using Microsoft.Win32;

namespace QuintetPet;

internal static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        using var singleton=new Mutex(true,@"Local\QuintetPet-v4",out bool first);
        if(!first){
            MessageBox.Show("桌宠已经在运行。可从任务栏右下角的西西图标选择“找回并排好”。","鸣潮五重奏");
            return;
        }
        Application.SetUnhandledExceptionMode(UnhandledExceptionMode.ThrowException);
        try{
            using var app=new PetApplication();
            Application.Run(app);
        }catch(Exception error){
            MessageBox.Show("桌宠已停止。请重新解压完整安装包。\n"+error.Message,"鸣潮五重奏",MessageBoxButtons.OK,MessageBoxIcon.Warning);
        }
    }
}

internal sealed class PetApplication : ApplicationContext
{
    readonly SettingsStore store=new(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "DSH-Quintet","DesktopPet"));
    readonly Dictionary<string,PetWindow> windows=[];
    readonly Control dispatcher=new();
    readonly System.Windows.Forms.Timer heartbeat=new(){Interval=1000};
    readonly NotifyIcon tray=new();
    readonly Icon icon=Artwork.TrayIcon();
    bool hidden,closed,readOnly;
    public Preferences State{get;private set;}=new();
    public bool PassThrough{get;private set;}
    public static long Now=>DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    Partner Current=>Partner.Get(State.Look.Character);

    public PetApplication()
    {
        try{State=store.Read();}
        catch(Exception ex)when(ex is IOException or UnauthorizedAccessException or InvalidDataException or System.Text.Json.JsonException){
            readOnly=true;
        }
        _=dispatcher.Handle;
        tray.Icon=icon;
        tray.ContextMenuStrip=Menu(null);
        tray.MouseClick+=(_,args)=>{if(args.Button==MouseButtons.Left)Post(ToggleHidden);};
        tray.Visible=true;
        heartbeat.Tick+=(_,_)=>RefreshClock();
        SystemEvents.DisplaySettingsChanged+=OnDisplayChanged;
        SystemEvents.PowerModeChanged+=OnPower;
        Rebuild();
        RefreshClock();
        if(State.Timer==null)Say(Current,null,readOnly?"设置不可读，本次不写入。":"摸摸头，或者右键找我玩。");
    }
    void Post(Action action){
        if(!closed&&dispatcher.IsHandleCreated)dispatcher.BeginInvoke(()=>{
            if(!closed)action();
        });
    }
    void OnDisplayChanged(object? sender,EventArgs e)=>Post(()=>Rebuild());
    void OnPower(object sender,PowerModeChangedEventArgs e){if(e.Mode==PowerModes.Resume)Post(RefreshClock);}
    public void Save(){
        if(readOnly||closed)return;
        try{store.Save(State);}
        catch(Exception e)when(e is IOException or UnauthorizedAccessException or InvalidDataException){
            readOnly=true;
            UpdateTip();
            Say(Current,null,"本次修改仅在本窗口保留。");
        }
    }
    void UpdateTip(){
        string mode=readOnly?" · 临时模式":PassThrough?" · 鼠标穿透":hidden?" · 已隐藏":"";
        string timer=State.Timer is Countdown c?" · "+c.Stamp(Now):"";
        tray.Text="鸣潮五重奏"+mode+timer+" · 右键菜单";
    }
    void Rebuild(bool dock=false){
        foreach(var window in windows.Values)window.Dispose();
        windows.Clear();
        if(!hidden){
            foreach(var partner in State.Together?Partner.All:[Current]){
                var window=new PetWindow(this,partner);
                windows.Add(partner.Key,window);
                window.Restore(dock);
            }
        }
        Save();
        UpdateTip();
        Schedule();
    }
    void ToggleHidden(){
        hidden=!hidden;
        Rebuild();
    }
    void Recover(){
        PassThrough=false;
        hidden=false;
        State.Positions.Clear();
        Rebuild(true);
        Say(Current,"peek","找到啦！位置已经重新排好。");
    }
    void ShowLook(Look look,bool together){
        State.Look=look;
        State.Together=together;
        if(!together&&State.Timer!=null)State.Timer=State.Timer with{Hero=look.Character};
        hidden=false;
        Rebuild();
        Say(Current,null,Current.TimeLine(DateTime.Now.Hour));
    }
    void Say(Partner actor,string? face,string message){
        if(windows.TryGetValue(actor.Key,out var w))w.Say(face,message);
    }
    public void Schedule(){
        // No frames or polls at idle. A paused clock also needs no timer.
        heartbeat.Enabled=!closed&&(State.Timer is {Left:null}||windows.Values.Any(w=>w.NeedsRefresh));
    }
    void RefreshClock(){
        if(State.Timer is Countdown timer&&timer.Done(Now)){
            State.Timer=null;
            Save();
            var actor=Partner.Get(timer.Hero);
            foreach(var w in windows.Values)w.ResetFace();
            Say(actor,"star",timer.Rest?"休息结束，准备好再开工。":"这一轮结束啦，起来走走吧。");
        }
        foreach(var w in windows.Values)w.Tick();
        UpdateTip();
        Schedule();
    }
    void Start(Partner p,bool rest,int minutes){
        if(State.Timer!=null)return;
        State.Timer=Countdown.Start(p.Key,rest,minutes,Now);
        if(hidden)ToggleHidden();
        Say(p,null,p.Lines[rest?6:5]);
        Save();
        RefreshClock();
    }
    void AdjustClock(Countdown timer,bool cancel){
        if(State.Timer!=timer||timer.Done(Now)){RefreshClock();return;}
        State.Timer=cancel?null:timer.Toggle(Now);
        foreach(var w in windows.Values)w.ResetFace();
        Say(Partner.Get(timer.Hero),null,cancel?"已经停下，下一轮你来决定。":State.Timer?.Left!=null?"暂停一下，等你回来。":"继续吧，我在这里。");
        Save();
        RefreshClock();
    }

    static ToolStripMenuItem Add(ToolStripItemCollection menu,string title,Action? action=null,bool tick=false){
        var button=new ToolStripMenuItem(title){Checked=tick};
        if(action!=null)button.Click+=(_,_)=>action();
        menu.Add(button);
        return button;
    }
    public ContextMenuStrip Menu(Partner? owner){
        var menu=new ContextMenuStrip{ShowImageMargin=false,ShowCheckMargin=true};
        // A placeholder keeps an empty context menu from suppressing Opening.
        Add(menu.Items,"鸣潮五重奏");
        menu.Opening+=(_,e)=>{
            var items=menu.Items;
            var previous=items.OfType<ToolStripItem>().ToArray();
            items.Clear();
            foreach(var old in previous)old.Dispose();
            Partner p=owner??Current;
            var look=State.Look;
            void Item(ToolStripItemCollection list,string name,Action fn,bool tick=false)=>Add(list,name,()=>Post(fn),tick);
            void Section()=>items.Add(new ToolStripSeparator());
            Add(items,p.Name+(State.Together?" · 五人在场":" · 单人陪伴")+(readOnly?" · 临时模式":"")).Enabled=false;
            var cast=Add(items,"选择搭档").DropDownItems;
            Item(cast,"五人一起上班",()=>ShowLook(look,true),State.Together);
            foreach(var friend in Partner.All)
                Item(cast,friend.Name,()=>ShowLook(look with{Character=friend.Key},false),!State.Together&&Current==friend);
            var style=Add(items,"更换画风").DropDownItems;
            Item(style,"手绘贴纸",()=>ShowLook(look with{Style="sticker"},State.Together),look.Style=="sticker");
            Item(style,"像素冒险",()=>ShowLook(look with{Style="pixel"},State.Together),look.Style=="pixel");
            var size=Add(items,"桌宠大小").DropDownItems;
            foreach(var (key,name) in new[]{("small","小"),("normal","标准"),("large","大")})
                Item(size,name,()=>ShowLook(look with{Size=key},State.Together),look.Size==key);
            Section();
            var interaction=Add(items,"和我互动").DropDownItems;
            void React(string label,string face,int phrase)=>Item(interaction,label,()=>Say(p,face,p.Lines[phrase]));
            React("摸摸头","love",1);
            React("投喂"+p.Snack,p.SnackPose,2);
            React("打个招呼","peek",0);
            React("抱抱我","tears",7);
            React("镜头看这里","work3",8);
            React("休息一会儿","nap",6);
            Item(interaction,"现在想说什么？",()=>Say(p,"idea",p.TimeLine(DateTime.Now.Hour)));
            if(State.Together)Item(interaction,"大家一起打招呼",()=>{
                foreach(var friend in Partner.All)Say(friend,"peek",friend.Lines[0]);
            });
            var faces=Add(items,"固定表情 · 25 款").DropDownItems;
            foreach(var (name,from,to) in new[]{("日常",0,9),("心情",9,17),("工作照",17,25)}){
                var poses=Add(faces,name).DropDownItems;
                for(int i=from;i<to;i++){
                    string id=Partner.Poses[i];
                    Item(poses,p.Label(i),()=>{
                        State.Faces[p.Key]=id;
                        if(windows.TryGetValue(p.Key,out var w))w.ResetFace();
                        Save();
                    },State.Pose(p)==id);
                }
            }
            if(State.Timer is Countdown timer){
                var data=Add(items,(timer.Rest?"休息":"专注")+" · "+Partner.Get(timer.Hero).Name+" "+timer.Stamp(Now)).DropDownItems;
                Item(data,timer.Left==null?"暂停":"继续",()=>AdjustClock(timer,false));
                Item(data,"提前结束",()=>AdjustClock(timer,true));
            }else{
                var data=Add(items,"专注与休息").DropDownItems;
                foreach(int n in new[]{15,25,50})Item(data,"专注 "+n+" 分钟",()=>Start(p,false,n));
                Item(data,"休息 5 分钟",()=>Start(p,true,5));
            }
            var photo=Add(items,"本机相馆").DropDownItems;
            Item(photo,"保存固定表情 PNG",()=>Export(p,false));
            Item(photo,"保存五人合照 PNG",()=>Export(p,true));
            Section();
            Item(items,"保持置顶",()=>{State.Pinned=!State.Pinned;Rebuild();},State.Pinned);
            Item(items,"安静模式 · 隐藏短句",()=>{State.Quiet=!State.Quiet;Rebuild();},State.Quiet);
            Item(items,"鼠标穿透 · 托盘可关闭",()=>{PassThrough=!PassThrough;Rebuild();},PassThrough);
            Item(items,hidden?"显示桌宠":"暂时隐藏",ToggleHidden);
            Item(items,"找回并排好",Recover);
            var settings=Add(items,"本机设置").DropDownItems;
            Item(settings,"导入搭配 JSON",Import);
            Item(settings,"清除设置并退出…",Reset);
            Section();
            Item(items,"退出桌宠",ExitThread);
            e.Cancel=false;
        };
        return menu;
    }
    void Export(Partner partner,bool group){
        using var dialog=new SaveFileDialog{Filter="PNG 图片|*.png",DefaultExt="png",AddExtension=true,OverwritePrompt=true,
            FileName=group?"Quintet-"+DateTime.Now.ToString("yyyyMMdd")+".png":partner.Key+"-"+State.Pose(partner)+".png"};
        if(dialog.ShowDialog()!=DialogResult.OK)return;
        try{
            Artwork.SavePng(dialog.FileName,partner,State,group);
            Say(partner,"star","相片收好啦。");
        }catch(Exception){MessageBox.Show("相片未能保存，请检查位置和可用空间。","本机相馆");}
    }
    void Import(){
        using var dialog=new OpenFileDialog{Filter="桌宠外观文件|*.json",CheckFileExists=true,Multiselect=false};
        if(dialog.ShowDialog()!=DialogResult.OK)return;
        try{
            using var f=File.OpenRead(dialog.FileName);
            if(f.Length is <=0 or >1024)throw new InvalidDataException();
            var bytes=new byte[(int)f.Length];
            f.ReadExactly(bytes);
            var look=Look.Parse(bytes);
            ShowLook(look,false);
        }catch(Exception e)when(e is IOException or UnauthorizedAccessException or InvalidDataException or System.Text.Json.JsonException){
            MessageBox.Show("请使用桌宠专用的三字段搭配 JSON，大小不超过 1 KB。现有设置未变。","导入搭配");
        }
    }
    void Reset(){
        if(MessageBox.Show("清除桌宠的外观、位置和计时记录并退出？已导出的相片与 DSH 记录将保留。","桌宠设置",MessageBoxButtons.OKCancel,MessageBoxIcon.Question)!=DialogResult.OK)return;
        try{store.Clear();readOnly=true;ExitThread();}
        catch(Exception ex)when(ex is IOException or UnauthorizedAccessException){MessageBox.Show("无法清除本机设置。","桌宠设置");}
    }
    protected override void Dispose(bool disposing){
        if(disposing&&!closed){
            Save();closed=true;
            SystemEvents.DisplaySettingsChanged-=OnDisplayChanged;
            SystemEvents.PowerModeChanged-=OnPower;
            heartbeat.Dispose();
            tray.Visible=false;tray.ContextMenuStrip?.Dispose();tray.Dispose();icon.Dispose();
            foreach(var w in windows.Values)w.Dispose();
            windows.Clear();
            dispatcher.Dispose();
        }
        base.Dispose(disposing);
    }
}
