using System.Drawing;
using System.Text.Json;

namespace QuintetPet;

internal sealed record Partner(string Key, string Name, string Accent, string Snack,
    string[] Work, string[] Lines)
{
    public static readonly Partner[] All =
    [
        new("phoebe","菲比啾比","#2859A1","面包",
            ["键盘搭子","整理文件","认真记事","面包枕头","早呀","理线中","便笺墙","收工啦"],
            ["第一行，交给我！","帽子要摸歪啦。","好香！面包角留给你。","抱紧键盘……换座！","这边有阳光，喜欢！","陪你敲完这一小段。","给键盘也放个假。","写完这行就睡！","左手抱键盘，右手比耶。"]),
        new("nuo","弗糯糯","#873453","热可可",
            ["探案中","核对清单","热可可","乱成一团","找到啦","换副眼镜","起拍","小青蛙"],
            ["让我看看今天的线索。","嗯？我没在偷偷看你。","杯子暖暖的……谢谢。","轻一点，放大镜要掉啦！","在这里也能看清。","把清单一项项看完吧。","闭上眼，听一小节。","再来一遍，这次不着急。","快门声和节拍正好合上。"]),
        new("ai","小爱 · 爱弥斯","#973F72","草莓糖",
            ["发射信号","请注意","来信了","庆祝","接线员","星图","纸飞机","点火"],
            ["星际通讯，接通！","摸头信号已收到！","草莓味的星星！","三、二、一，起飞！","着陆成功，信号满格。","专注航线已经规划好啦。","暂时降落，补充能量。","今天的星光也分你一半。","扫描完毕，笑容满分！"]),
        new("yaya","娅娅 · 达妮娅","#774598","小蛋糕",
            ["对台本","抱紧小熊","番茄钟","谢幕","开拍","沙漏","困啦","奖牌"],
            ["下一幕，轮到你啦。","小熊也想被摸摸。","最后一口奶油给小熊。","舞台转场中……","新舞台，灯光就位！","计时的事就交给我。","幕间休息，伸个懒腰吧。","今晚的谢幕要早点哦。","我没躲，这叫找角度。"]),
        new("xixi","西西 · 西格莉卡","#9C4019","小橘子",
            ["解读符文","橘橘宝","观鸟图鉴","准备拍啦","怎么又是尾巴","明日书签","星夜观测","下课啦"],
            ["我的镜头准备好啦。","嘘，小鸟就在旁边。","橘子分你一半！","换个角度，先别拍！","好，就在这里蹲点。","你来专注，我来对焦。","去窗边看看小鸟吧。","这次一定拍到正脸。","三、二、一……别飞呀！"])
    ];
    public static readonly string[] Poses = "hello peek nap typing ask mail oops pass tears debug love book tea gasp pout idea star work0 work1 work2 work3 work4 work5 work6 work7".Split(' ');
    static readonly string[] Labels = "初见 探头 打盹 敲代码 举手 来信 冒汗 庆祝 泪眼 查错 爱心 读书 喝茶 吃惊 鼓嘴 灵感 星星".Split(' ');
    public static Partner Get(string key) => Array.Find(All, p=>p.Key==key) ?? All[^1];
    public string Label(int i) => i<Labels.Length ? Labels[i] : Work[i-Labels.Length];
    public string FocusPose => Key switch {"nuo"=>"work0","ai"=>"work5","yaya"=>"work2","xixi"=>"work2",_=>"typing"};
    public string SnackPose => Key switch {"xixi"=>"work1","nuo"=>"work2","phoebe"=>"work3",_=>"tea"};
    public string TimeLine(int hour) => hour switch {
        <6 or >=23 => Key switch {"phoebe"=>"写完这行就睡。","nuo"=>"……上一行也是这么说的。","ai"=>$"现在是 {hour} 点，收到吗？","yaya"=>"该给今天谢幕了。",_=>"好晚啦，鸟儿都睡了。"},
        <12 => Lines[0], <18 => Lines[7], _ => Lines[6]};
}

internal sealed record Anchor(int X,int Y)
{
    public static Anchor Fit(Rectangle area,int width,int height,Anchor pos) => new(
        Math.Clamp(pos.X,area.Left,Math.Max(area.Left,area.Right-width)),
        Math.Clamp(pos.Y,area.Top,Math.Max(area.Top,area.Bottom-height)));
    public static Anchor Dock(Rectangle area,int width,int height,int index,bool group)
    {
        int count=group ? Partner.All.Length : 1;
        int step=Math.Min(width,Math.Max(0,(area.Width-width-12)/Math.Max(1,count-1)));
        int right=area.Right-width-8;
        return Fit(area,width,height,new(right-(count-index-1)*step,area.Bottom-height-8));
    }
}

internal sealed record Look(string Character,string Style,string Size)
{
    public static readonly Look Default=new("xixi","sticker","normal");
    public bool Valid => Partner.All.Any(p=>p.Key==Character)
        && Style is "sticker" or "pixel" && Size is "small" or "normal" or "large";
    public int Target => Size switch {"small"=>96,"large"=>192,_=>144};
    public static Look Parse(ReadOnlyMemory<byte> json)
    {
        if(json.Length is 0 or >1024)throw new InvalidDataException();
        if(json.Span.StartsWith(new byte[]{239,187,191}))json=json[3..];
        using var document=JsonDocument.Parse(json,new JsonDocumentOptions{MaxDepth=2});
        var root=document.RootElement;
        if(root.ValueKind!=JsonValueKind.Object||root.EnumerateObject().Count()!=3)throw new InvalidDataException();
        string Read(string name) => root.TryGetProperty(name,out var entry)&&entry.ValueKind==JsonValueKind.String
            ? entry.GetString()! : throw new InvalidDataException();
        var look=new Look(Read("character"),Read("style"),Read("size"));
        return look.Valid ? look : throw new InvalidDataException();
    }
}

internal sealed record Countdown(string Hero,bool Rest,int Minutes,long Until,long? Left=null)
{
    public long Remaining(long now)=>Math.Max(0,Left??Until-now);
    public bool Done(long now)=>Left is null&&Remaining(now)==0;
    public Countdown Toggle(long now)=>Left is long ms ? this with{Until=now+ms,Left=null} : this with{Left=Remaining(now)};
    public string Stamp(long now)
    {
        long seconds=(Remaining(now)+999)/1000;
        return $"{seconds/60:00}:{seconds%60:00}";
    }
    public static Countdown Start(string hero,bool rest,int minutes,long now)=>new(hero,rest,minutes,now+minutes*60_000L);
    public bool Valid => Hero!=null&&Partner.Get(Hero).Key==Hero&&Minutes is >=1 and <=120
        && Until>0 && Until<253402300800000L && (!Left.HasValue||Left>=0&&Left<=Minutes*60000);
}

internal sealed class Preferences
{
    public Look Look {get;set;}=Look.Default;
    public bool Together {get;set;}
    public bool Pinned {get;set;}=true;
    public bool Quiet {get;set;}
    public Dictionary<string,Anchor> Positions {get;set;}=[];
    public Dictionary<string,string> Faces {get;set;}=[];
    public Countdown? Timer {get;set;}
    public string Pose(Partner p)=>Faces.GetValueOrDefault(p.Key,"hello");
    public Preferences Check()
    {
        if(Look?.Valid!=true||Positions==null||Faces==null)throw new InvalidDataException();
        if(Timer?.Valid!=true)Timer=null;
        if(Positions.Count>Partner.All.Length*2||Faces.Count>Partner.All.Length ||
            Positions.Any(x=>x.Value==null||Math.Abs((long)x.Value.X)>1_000_000||Math.Abs((long)x.Value.Y)>1_000_000)||
            Faces.Any(x=>!Partner.Poses.Contains(x.Value)))throw new InvalidDataException();
        return this;
    }
}

internal sealed class SettingsStore(string folder)
{
    readonly string path=Path.Combine(folder,"preferences.json");
    public Preferences Read()
    {
        if(!File.Exists(path))return new();
        if(new FileInfo(path).Length>16384)throw new InvalidDataException();
        return JsonSerializer.Deserialize<Preferences>(File.ReadAllText(path))?.Check()??throw new InvalidDataException();
    }
    public void Save(Preferences state)
    {
        Directory.CreateDirectory(folder);
        string temporary=path+".tmp";
        try{
            File.WriteAllText(temporary,JsonSerializer.Serialize(state.Check()));
            File.Move(temporary,path,true);
        }finally{if(File.Exists(temporary))File.Delete(temporary);}
    }
    public void Clear(){File.Delete(path);}
}
