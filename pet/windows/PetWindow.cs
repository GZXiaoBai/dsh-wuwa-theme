using System.ComponentModel;
using System.Runtime.InteropServices;

namespace QuintetPet;

internal sealed class PetWindow : Form
{
    const int Layered=0x80000, ToolWindow=0x80, NoActivate=0x8000000, Transparent=0x20, AlwaysOnTop=8;
    const int MouseActivate=0x0021, DoNotActivate=3;
    const uint PictureAlpha=2;
    readonly PetApplication app;
    readonly Partner partner;
    string CurrentKey=string.Empty;
    string? line,pose;
    long lineEnd;
    Bitmap? portrait;
    Point? down;
    Point start;
    bool dragged;
    bool ready;
    bool painting;
    float ScaleFactor=>DeviceDpi/96f;
    string LocationKey=>(app.Linked!=null?app.Count+":":app.State.Together?"group:":"solo:")+partner.Key;
    bool IsWorking=>app.State.Timer?.Hero==partner.Key;

    [StructLayout(LayoutKind.Sequential,Pack=1)]
    struct Blend{public byte Operation,Flags,Opacity,Format;}
    [DllImport("user32.dll",SetLastError=true)]
    static extern bool UpdateLayeredWindow(IntPtr hwnd,IntPtr hdcDst,ref Point dst,ref Size size,
        IntPtr hdcSrc,ref Point src,uint color,ref Blend blend,uint flags);
    [DllImport("gdi32.dll")]static extern IntPtr CreateCompatibleDC(IntPtr hdc);
    [DllImport("gdi32.dll")]static extern bool DeleteDC(IntPtr hdc);
    [DllImport("gdi32.dll")]static extern IntPtr SelectObject(IntPtr hdc,IntPtr h);
    [DllImport("gdi32.dll")]static extern bool DeleteObject(IntPtr h);
    [DllImport("user32.dll",SetLastError=true)]
    static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int width,int height,uint flags);

    public PetWindow(PetApplication context,Partner actor)
    {
        app=context;
        partner=actor;
        Text="鸣潮五重奏 · "+actor.Name;
        FormBorderStyle=FormBorderStyle.None;
        ShowInTaskbar=false;
        StartPosition=FormStartPosition.Manual;
        AutoScaleMode=AutoScaleMode.None;
        ContextMenuStrip=app.Menu(actor);
    }

    protected override bool ShowWithoutActivation=>true;
    protected override CreateParams CreateParams
    {
        get{
            var p=base.CreateParams;
            p.ExStyle|=Layered|ToolWindow|NoActivate;
            if(app?.PassThrough==true)p.ExStyle|=Transparent;
            if(app?.State.Pinned==true)p.ExStyle|=AlwaysOnTop;
            return p;
        }
    }
    protected override void WndProc(ref Message m){
        if(m.Msg==MouseActivate){m.Result=(IntPtr)DoNotActivate;return;}
        base.WndProc(ref m);
    }
    void MoveWithoutActivation(Point pos){
        if(!SetWindowPos(Handle,IntPtr.Zero,pos.X,pos.Y,0,0,0x0001|0x0004|0x0010|0x0200))
            throw new Win32Exception(Marshal.GetLastWin32Error());
    }
    public void Restore(bool dock)
    {
        var area=Screen.PrimaryScreen?.WorkingArea??SystemInformation.WorkingArea;
        var state=app.State;
        var startSize=Artwork.Extent(state.Look,ScaleFactor);
        var p=!dock&&state.Positions.TryGetValue(LocationKey,out var saved)
            ? saved:QuintetPet.Anchor.Dock(area,startSize.Width,startSize.Height,state.Together?Array.IndexOf(Partner.All,partner):0,app.Count);
        var work=Screen.FromRectangle(new Rectangle(new Point(p.X,p.Y),startSize)).WorkingArea;
        var dest=QuintetPet.Anchor.Fit(work,startSize.Width,startSize.Height,p);
        Bounds=new(dest.X,dest.Y,startSize.Width,startSize.Height);
        _=Handle;
        ready=true;
        ClampHere();
        PaintLayer();
        Show();
        PaintLayer();
    }
    void ClampHere(){
        var area=Screen.FromControl(this).WorkingArea;
        var size=Artwork.Extent(app.State.Look,ScaleFactor);
        Anchor pos=QuintetPet.Anchor.Fit(area,size.Width,size.Height,new(Left,Top));
        MoveWithoutActivation(new(pos.X,pos.Y));
        app.State.Positions[LocationKey]=pos;
    }

    public void Say(string? face,string? message){
        if(IsDisposed)return;
        line=app.State.Quiet?null:message;pose=face;
        lineEnd=Environment.TickCount64+4600;
        PaintLayer();
        app.Schedule();
    }
    public bool NeedsRefresh=>lineEnd>0;
    public void Tick(){
        bool expired=lineEnd!=0&&Environment.TickCount64>=lineEnd;
        if(expired){lineEnd=0;line=null;pose=null;}
        if(expired||IsWorking)PaintLayer();
    }
    public void ResetFace(){
        line=null;pose=null;lineEnd=0;
        PaintLayer();
    }
    protected override void OnDpiChanged(DpiChangedEventArgs e){
        base.OnDpiChanged(e);
        if(ready&&!IsDisposed)BeginInvoke(()=>{
            if(IsDisposed||!ready)return;
            if(!down.HasValue)ClampHere();
            PaintLayer();
        });
    }
    void PaintLayer()
    {
        if(!ready||painting||IsDisposed)return;
        painting=true;
        try{
            var settings=app.State;
            var active=IsWorking?settings.Timer:null;
            var linked=app.Linked;
            string normal=linked?.Pose(partner,DateTime.Now.Hour)??
                (active==null?settings.Pose(partner):active.Rest?"tea":active.Left!=null?"book":partner.FocusPose);
            var key=dragged?"gasp":pose??normal;
            string cache=settings.Look.Style+":"+key;
            if(cache!=CurrentKey||portrait==null){
                var next=Artwork.Load(partner,settings.Look.Style,key);
                portrait?.Dispose();portrait=next;CurrentKey=cache;
            }
            long now=PetApplication.Now;
            string? clock=active==null?null:linked!=null&&active.Remaining(now)==0?"等待 DSH 更新":
                (active.Left!=null?"暂停":active.Rest?"休息":"专注")+"  "+active.Stamp(now);
            var caption=dragged?partner.Lines[3]:line;
            using var bitmap=Artwork.Frame(partner,settings.Look,ScaleFactor,portrait,settings.Quiet?null:caption,clock,linked?.Dark==true);
            var size=bitmap.Size;Point dst=Location,src=Point.Empty;
            var blend=new Blend{Opacity=255,Format=1};
            IntPtr dc=CreateCompatibleDC(IntPtr.Zero),h=IntPtr.Zero,prior=IntPtr.Zero;
            if(dc==IntPtr.Zero)throw new Win32Exception("无法创建桌宠图层。");
            try{
                h=bitmap.GetHbitmap(Color.FromArgb(0));
                prior=SelectObject(dc,h);
                if(prior==IntPtr.Zero||prior==(IntPtr)(-1))throw new Win32Exception("无法加载桌宠图像。");
                if(!UpdateLayeredWindow(Handle,IntPtr.Zero,ref dst,ref size,dc,ref src,0,ref blend,PictureAlpha))
                    throw new Win32Exception(Marshal.GetLastWin32Error());
            }finally{
                if(prior!=IntPtr.Zero&&prior!=(IntPtr)(-1))SelectObject(dc,prior);
                if(h!=IntPtr.Zero)DeleteObject(h);
                DeleteDC(dc);
            }
        }finally{painting=false;}
    }

    // Only coordinates delivered by this form's mouse events are used.
    protected override void OnMouseDown(MouseEventArgs e){
        base.OnMouseDown(e);
        if(e.Button!=MouseButtons.Left||app.PassThrough)return;
        down=PointToScreen(e.Location);start=Location;
        Capture=true;
    }
    protected override void OnMouseMove(MouseEventArgs e){
        base.OnMouseMove(e);
        if(down is not Point origin||e.Button!=MouseButtons.Left)return;
        var here=PointToScreen(e.Location);
        int dx=here.X-origin.X,dy=here.Y-origin.Y;
        if(!dragged){
            Size threshold=SystemInformation.DragSize;
            if(Math.Abs(dx)<threshold.Width&&Math.Abs(dy)<threshold.Height)return;
            dragged=true;PaintLayer();
        }
        MoveWithoutActivation(new Point(start.X+dx,start.Y+dy));
    }
    protected override void OnMouseUp(MouseEventArgs e){
        base.OnMouseUp(e);
        if(e.Button!=MouseButtons.Left||!down.HasValue)return;
        bool moved=dragged;
        down=null;dragged=false;Capture=false;
        if(moved){ClampHere();app.Save();Say("star",partner.Lines[4]);}
        else Say("love",partner.Lines[1]);
    }
    protected override void OnMouseCaptureChanged(EventArgs e){
        base.OnMouseCaptureChanged(e);
        if(Capture||!down.HasValue)return;
        down=null;dragged=false;
        if(!IsDisposed&&ready){ClampHere();PaintLayer();}
    }
    protected override void Dispose(bool disposing){
        ready=false;
        if(disposing){portrait?.Dispose();portrait=null;ContextMenuStrip?.Dispose();}
        base.Dispose(disposing);
    }
}
