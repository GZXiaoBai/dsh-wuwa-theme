using System.Text.Json;

namespace QuintetPet;

// Only normalized UI state crosses this pipe. There are no clickable URLs,
// arbitrary strings for display, file paths or commands in the protocol.
internal sealed record LinkedClock(string Type,bool Paused,long End,long Left);

internal sealed record LinkedState(long Seq,string Character,string Style,string Size,
    string Status,bool Quiet,bool Dark,LinkedClock? Clock)
{
    public static readonly string[] Teams=["trio","quartet","quintet"];
    public static bool IsCharacter(string value)=>Teams.Contains(value)||Partner.All.Any(p=>p.Key==value);
    public int Count=>Character switch{"trio"=>3,"quartet"=>4,"quintet"=>5,_=>1};
    public string Speaker=>Count==1?Character:Status switch{
        "typing"=>"phoebe","oops"=>"nuo","ask" or "mail"=>"ai",
        _=>Count==5?"xixi":"phoebe"};
    public string TimerOwner=>Count==1?Character:Count>=4?"yaya":"phoebe";
    public string? Message=>Quiet?null:Status switch{
        "typing"=>"正在工作，稍等一下。","oops"=>"有异常，回值班室看看吧。",
        "ask"=>"有件事等你确认。","mail"=>"有新消息要看看吗？",_=>null};
    public Countdown? Countdown=>Clock==null?null:new(TimerOwner,Clock.Type=="rest",120,
        Clock.End,Clock.Paused?Clock.Left:null);

    public string Pose(Partner actor,int hour){
        if(actor.Key==Speaker&&Status!="idle")return Status;
        if(Clock!=null&&actor.Key==TimerOwner)
            return Clock.Type=="rest"?"tea":Clock.Paused?"book":actor.FocusPose;
        if(actor.Key=="xixi"&&Count>1)return Status switch{
            "typing"=>"work0","mail"=>"work3",_=>Dark||hour<6||hour>=23?"work6":"work2"};
        if(Count==1)return "hello";
        return actor.Key switch{"phoebe"=>"peek","nuo"=>"work1","ai"=>"work5","yaya"=>"work0",_=>"hello"};
    }
    public bool SameDisplay(LinkedState? other)=>other!=null&&this==other with{Seq=Seq};
}

internal static class LinkedProtocol
{
    public const int LineLimit=4096;
    public const string Ready="{\"type\":\"ready\",\"v\":1}";
    public const string Quit="{\"type\":\"quit\"}";
    public static string Action(string op,string? value=null)
    {
        bool ok=op switch{
            "character"=>value!=null&&LinkedState.IsCharacter(value),
            "style"=>value is "sticker" or "pixel",
            "size"=>value is "small" or "normal" or "large",
            "pause" or "resume" or "focus" or "desk" or "birds"=>value==null,
            _=>false
        };
        if(!ok)throw new ArgumentException("Unsupported menu action.");
        return value==null?JsonSerializer.Serialize(new{type="action",op}):JsonSerializer.Serialize(new{type="action",op,value});
    }

    static bool Keys(JsonElement element,params string[] keys){
        if(element.ValueKind!=JsonValueKind.Object)return false;
        var remaining=new HashSet<string>(keys,StringComparer.Ordinal);
        foreach(var key in element.EnumerateObject())if(!remaining.Remove(key.Name))return false;
        return remaining.Count==0;
    }
    static string Word(JsonElement e,string key)=>e.GetProperty(key).GetString()??"";
    static LinkedState? State(JsonElement root)
    {
        if(!Keys(root,"type","v","seq","character","style","size","status","quiet","dark","clock")
            ||root.GetProperty("v").GetInt32()!=1)return null;
        var seq=root.GetProperty("seq").GetInt64();
        var character=Word(root,"character");
        var style=Word(root,"style");
        var size=Word(root,"size");
        var status=Word(root,"status");
        if(seq<0||seq>9007199254740991||!LinkedState.IsCharacter(character)||
           style is not ("sticker" or "pixel")||size is not ("small" or "normal" or "large")||
           status is not ("idle" or "typing" or "oops" or "mail" or "ask"))return null;
        LinkedClock? clock=null;
        var source=root.GetProperty("clock");
        if(source.ValueKind!=JsonValueKind.Null){
            if(!Keys(source,"type","paused","end","left"))return null;
            var kind=Word(source,"type");
            var paused=source.GetProperty("paused").GetBoolean();
            var end=source.GetProperty("end").GetInt64();
            var left=source.GetProperty("left").GetInt64();
            if(kind is not ("work" or "rest")||end is <0 or >9007199254740991L||left is <0 or >9007199254740991L
                ||(paused?end!=0:left!=0||end==0))return null;
            clock=new(kind,paused,end,left);
        }
        return new(seq,character,style,size,status,root.GetProperty("quiet").GetBoolean(),
            root.GetProperty("dark").GetBoolean(),clock);
    }

    // Runs on a background thread with synchronous UI dispatch for each
    // state. Acknowledge only after a successful dispatch. Duplicate or stale
    // frames must not produce reactions or acknowledge unconsumed revisions.
    public static void Run(Stream input,Action<string> send,Action<LinkedState> apply,Action recover)
    {
        long prior=-1;
        send(Ready);
        var line=new byte[LineLimit];
        var buffer=new byte[2048];
        int length=0;
        for(;;){
            int read=input.Read(buffer,0,buffer.Length);
            if(read==0)return;
            for(int i=0;i<read;i++){
                if(buffer[i]!=10){
                    if(length<LineLimit)line[length]=buffer[i];
                    if(length<=LineLimit)length++;
                    continue;
                }
                int n=length;
                length=0;
                if(n==0||n>LineLimit)continue;
                LinkedState? next;
                try{
                    using var doc=JsonDocument.Parse(line.AsMemory(0,n),new JsonDocumentOptions{MaxDepth=3});
                    var root=doc.RootElement;
                    if(root.ValueKind!=JsonValueKind.Object||!root.TryGetProperty("type",out var type))continue;
                    string? k=type.GetString();
                    if(k=="stop"&&Keys(root,"type"))return;
                    if(k=="recover"&&Keys(root,"type")){if(prior>=0)recover();continue;}
                    if(k!="state")continue;
                    next=State(root);
                }catch(Exception e)when(e is JsonException or InvalidOperationException or FormatException or ArgumentException){
                    continue;
                }
                if(next==null||next.Seq<=prior)continue;
                apply(next);
                prior=next.Seq;
                send(JsonSerializer.Serialize(new{type="ack",seq=prior}));
            }
        }
    }
}
