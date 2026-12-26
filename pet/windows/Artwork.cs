using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;

namespace QuintetPet;

internal static class Artwork
{
    static Stream Resource(string name)=>typeof(Artwork).Assembly.GetManifestResourceStream("portrait."+name)
        ??throw new InvalidDataException("缺少角色资源。");
    public static Icon TrayIcon(){
        using var stream=Resource("icon");
        using var large=new Icon(stream,new Size(32,32));
        return (Icon)large.Clone();
    }
    public static Bitmap Load(Partner partner,string style,string pose){
        using var stream=Resource(partner.Key+"-"+style+"-"+pose+".png");
        using var png=new Bitmap(stream);
        return new Bitmap(png);
    }
    static readonly Color Ink=Color.FromArgb(60,40,58);
    static readonly Color Cream=Color.FromArgb(255,251,240);
    static void Shape(Graphics g,RectangleF r,float radius,Color fill,Color outline,float weight=2)
    {
        using var p=new GraphicsPath();
        if(radius<=0)p.AddRectangle(r);
        else{
            float d=radius*2;
            p.AddArc(r.Left,r.Top,d,d,180,90);
            p.AddArc(r.Right-d,r.Top,d,d,270,90);
            p.AddArc(r.Right-d,r.Bottom-d,d,d,0,90);
            p.AddArc(r.Left,r.Bottom-d,d,d,90,90);
            p.CloseFigure();
        }
        using var brush=new SolidBrush(fill);
        using var pen=new Pen(outline,weight);
        g.FillPath(brush,p);
        g.DrawPath(pen,p);
    }
    static void Label(Graphics g,string text,RectangleF rect,float pixels,Color ink,bool bold=false)
    {
        using var font=new Font("Microsoft YaHei UI",pixels,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel);
        using var brush=new SolidBrush(ink);
        using var bounds=new StringFormat{Alignment=StringAlignment.Center,LineAlignment=StringAlignment.Center,Trimming=StringTrimming.EllipsisCharacter};
        g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
        g.DrawString(text,font,brush,rect,bounds);
    }
    static void DrawPet(Graphics g,Image image,Point centre,int side,bool pixel)
    {
        g.InterpolationMode=pixel?InterpolationMode.NearestNeighbor:InterpolationMode.HighQualityBicubic;
        g.PixelOffsetMode=PixelOffsetMode.Half;
        if(pixel)side=Math.Max(1,(int)Math.Round((double)side/image.Width))*image.Width;
        var box=new Rectangle(centre.X-side/2,centre.Y-side/2,side,side);
        using var edge=new ImageAttributes();
        edge.SetWrapMode(WrapMode.TileFlipXY);
        g.DrawImage(image,box,0,0,image.Width,image.Height,GraphicsUnit.Pixel,edge);
        g.PixelOffsetMode=PixelOffsetMode.Default;
    }

    // Reserve fixed headroom and a small clock strip, so neither changes the
    // character's resting point. Fully transparent pixels accept no input.
    public static Size Extent(Look look,float scale) => new(
        (int)Math.Ceiling(Math.Max(202*scale,look.Target*scale+50)),
        (int)Math.Ceiling((look.Target+100)*scale+50));
    public static Bitmap Frame(Partner p,Look look,float scale,Bitmap portrait,string? phrase,string? clock,bool dark)
    {
        var size=Extent(look,scale);
        var b=new Bitmap(size.Width,size.Height,PixelFormat.Format32bppPArgb);
        using var g=Graphics.FromImage(b);
        g.Clear(Color.Transparent);
        bool pixel=look.Style=="pixel";
        var accent=ColorTranslator.FromHtml(p.Accent);
        var paper=dark?Color.FromArgb(35,38,61):Cream;
        var ink=dark?Cream:Ink;
        g.SmoothingMode=pixel?SmoothingMode.None:SmoothingMode.AntiAlias;
        int side=(int)Math.Round(look.Target*scale),center=size.Width/2;
        DrawPet(g,portrait,new(center,(int)(65*scale)+25+side/2),side,pixel);
        if(!string.IsNullOrWhiteSpace(phrase)){
            const int w=196;
            var rect=new RectangleF(center-w*scale/2,2*scale,w*scale,55*scale);
            Shape(g,rect,pixel?0:14*scale,paper,dark?Color.Thistle:accent,2*scale);
            Label(g,phrase,new(rect.X+8*scale,rect.Y+3*scale,rect.Width-16*scale,rect.Height-6*scale),14*scale,ink,true);
        }
        if(clock!=null){
            var rect=new RectangleF(center-60*scale,size.Height-32*scale,120*scale,28*scale);
            Shape(g,rect,pixel?0:12*scale,dark?paper:accent,dark?Color.Thistle:Cream,2*scale);
            Label(g,clock,rect,13*scale,Color.White,true);
        }
        return b;
    }

    public static void SavePng(string target,Partner selected,Preferences prefs,bool group)
    {
        if(!group){
            using var single=Load(selected,prefs.Look.Style,prefs.Pose(selected));
            single.Save(target,ImageFormat.Png);
            return;
        }
        // This is a contact sheet assembled only from packaged PNGs.
        using var card=new Bitmap(1500,670,PixelFormat.Format32bppPArgb);
        using var g=Graphics.FromImage(card);
        g.Clear(Cream);
        var pixel=prefs.Look.Style=="pixel";
        g.SmoothingMode=pixel?SmoothingMode.None:SmoothingMode.AntiAlias;
        Shape(g,new(26,26,1448,618),pixel?0:36,Cream,Ink,4);
        Label(g,"鸣潮五重奏    /    桌边合影",new(50,54,1400,76),48,Ink,true);
        for(int i=0;i<Partner.All.Length;i++){
            var actor=Partner.All[i];
            var accent=ColorTranslator.FromHtml(actor.Accent);
            int x=70+i*276;
            Shape(g,new(x,168,256,335),pixel?0:24,Color.White,accent,3);
            using var photo=Load(actor,prefs.Look.Style,prefs.Pose(actor));
            DrawPet(g,photo,new(x+128,317),205,pixel);
            Label(g,actor.Name,new(x,443,256,40),22,accent,true);
        }
        Label(g,"QUINTET    •    "+DateTime.Now.ToString("yyyy.MM.dd"),new(50,544,1400,66),26,Ink);
        g.Flush();
        card.Save(target,ImageFormat.Png);
    }
}
