using System.Reflection.Metadata;
using System.Drawing;
using System.Text;
using System.Text.Json;
using QuintetPet;

if(args is ["--linked-probe"]){
    using var writer=new StreamWriter(Console.OpenStandardOutput(),new UTF8Encoding(false)){NewLine="\n",AutoFlush=true};
    LinkedProtocol.Run(Console.OpenStandardInput(),writer.WriteLine,_=>{},()=>{});
    return;
}
int count=0;
void Check(bool pass,string message)
{
    count++;
    if(!pass)throw new Exception("Check failed: "+message);
}
var root=Path.GetFullPath(Path.Combine(AppContext.BaseDirectory,"../../../../obj/portrait"));
var portraits=new HashSet<string>();
foreach(var actor in Partner.All){
    foreach(var style in new[]{"pixel","sticker"})for(int i=0;i<Partner.Poses.Length;i++){
        var key=actor.Key+"-"+style+"-"+Partner.Poses[i]+".png";
        Check(File.Exists(Path.Combine(root,key))&&portraits.Add(key)&&actor.Label(i).Length>0,key);
    }
    Check(actor.Lines.Length==9&&actor.Lines.All(x=>x.Length>0),"dialogue");
    Check(Partner.Poses.Contains(actor.FocusPose)&&Partner.Poses.Contains(actor.SnackPose),"role actions");
}
Check(portraits.Count==250,"unique art");
foreach(var role in Partner.All)foreach(var style in new[]{"sticker","pixel"})foreach(var size in new[]{"small","normal","large"}){
    var json=JsonSerializer.SerializeToUtf8Bytes(new{character=role.Key,style,size});
    Check(Look.Parse(json)==new Look(role.Key,style,size),"look");
}
var example=File.ReadAllText(Path.Combine(root,"../../xixi.json"));
Check(Look.Parse(Encoding.UTF8.GetBytes(example))==Look.Default,"published example");
foreach(var input in new[]{example.Replace("xixi","quintet"),example.Replace("xixi","../../"),example.Replace("style","size"),
    example.Replace("normal","https://example.invalid"),example.Replace("}",",\"x\":1}"),"{}","[]","null","not-json",new string('a',1025)}){
    try{Look.Parse(Encoding.UTF8.GetBytes(input));Check(false,"invalid input");}catch(Exception e)when(e is JsonException or InvalidDataException){count++;}
}
var screen=new Rectangle(-1920,-125,1920,1080);
Check(Anchor.Fit(screen,230,250,new(500,800))==new Anchor(-230,705),"negative monitor");
Check(Anchor.Fit(new(0,0,100,100),300,280,new(-90,200))==new Anchor(0,0),"tiny monitor");
Check(Enumerable.Range(0,5).Select(i=>Anchor.Dock(screen,230,250,i,5)).Distinct().Count()==5,"five placements");
var clock=Countdown.Start("xixi",false,25,500);
Check(clock.Stamp(501)=="25:00","ceiling");
var paused=clock.Toggle(60_500);
Check(paused.Stamp(800_000)=="24:00"&&!paused.Done(1_000_000_000),"pause");
var resumed=paused.Toggle(900_000);
Check(resumed.Stamp(2_339_990)=="00:01"&&resumed.Done(2_340_000),"resume and wake");
var dir=Path.Combine(Path.GetTempPath(),"pet-test-"+Guid.NewGuid().ToString("N"));
try{
    var store=new SettingsStore(dir);
    var original=store.Read();
    Check(original.Look==Look.Default,"first launch");
    original.Timer=paused;
    original.Positions["solo:xixi"]=new(-100,160);
    original.Faces["xixi"]="work3";
    store.Save(original);
    var saved=store.Read();
    Check(saved.Positions["solo:xixi"].X==-100&&saved.Pose(Partner.Get("xixi"))=="work3"&&saved.Timer==paused,"persistence");
    saved.Faces["xixi"]="../file";
    try{store.Save(saved);Check(false,"bad pose");}catch(InvalidDataException){count++;}
    Check(store.Read().Timer==paused,"invalid update did not trash state");
    store.Clear();Check(store.Read().Timer==null,"clear");
}finally{if(Directory.Exists(dir))Directory.Delete(dir,true);}
Console.WriteLine($"PASS: {count} platform-independent assertions. Windows UI is not exercised.");

if(args.Length==2){
    using var exe=File.OpenRead(args[0]);
    using var pe=new System.Reflection.PortableExecutable.PEReader(exe);
    Check(pe.PEHeaders.CoffHeader.Machine==System.Reflection.PortableExecutable.Machine.Amd64,"native x64 app host");
    Check(pe.PEHeaders.PEHeader?.Subsystem==System.Reflection.PortableExecutable.Subsystem.WindowsGui,"GUI subsystem");
    using var dll=File.OpenRead(args[1]);
    using var library=new System.Reflection.PortableExecutable.PEReader(dll);
    var metadata=library.GetMetadataReader();
    var offset=library.PEHeaders.CorHeader!.ResourcesDirectory.RelativeVirtualAddress;
    var resources=library.GetSectionData(offset);
    Check(metadata.ManifestResources.Count==251,"embedded images and icon");
    foreach(var handle in metadata.ManifestResources){
        var resource=metadata.GetManifestResource(handle);
        var name=metadata.GetString(resource.Name);
        var reader=resources.GetReader((int)resource.Offset,resources.Length-(int)resource.Offset);
        var data=reader.ReadBytes(reader.ReadInt32());
        string key=name=="portrait.icon"?"QuintetPet.ico":name["portrait.".Length..];
        Check(name.StartsWith("portrait.")&&(key=="QuintetPet.ico"||portraits.Remove(key)),name);
        Check(data.SequenceEqual(File.ReadAllBytes(Path.Combine(root,key))),"resource parity");
    }
    Check(portraits.Count==0,"all poses embedded");
    Console.WriteLine($"PASS: {count} total checks including PE and embedded resources. No Windows process launched.");
}

var actions=new[]{"desk","focus","birds","pause","resume"};
Check(LinkedProtocol.Quit=="{\"type\":\"quit\"}","manual exit");
foreach(string action in actions)Check(LinkedProtocol.Action(action)==$"{{\"type\":\"action\",\"op\":\"{action}\"}}","link menu");
foreach(string op in new[]{"character","style","size"}){
    string[] values=op switch{
        "character"=>Partner.All.Select(p=>p.Key).Concat(LinkedState.Teams).ToArray(),
        "style"=>["pixel","sticker"],_=>["small","normal","large"]};
    foreach(string value in values){
        var payload=JsonSerializer.Serialize(new{type="action",op,value});
        Check(LinkedProtocol.Action(op,value)==payload,"valid "+op);
    }
}
foreach(var (op,value) in new[]{("start",null),("stop",null),("pause","arbitrary"),("character","other"),("style","http://invalid"),("size","-1"),("run","unknown")}){
    try{LinkedProtocol.Action(op,value);Check(false,"unsafe native action");}catch(ArgumentException){count++;}
}

string Frame(int seq=1,string character="quintet",string style="pixel",string size="normal",
             string status="typing",bool quiet=false,bool dark=true,object? clock=null)=>
    JsonSerializer.Serialize(new{type="state",v=1,seq,character,style,size,status,quiet,dark,clock});
var frames=new List<LinkedState>();
var replies=new List<string>();
int recoveries=0;
void Deliver(string text){
    frames.Clear();replies.Clear();recoveries=0;
    using var input=new MemoryStream(Encoding.UTF8.GetBytes(text));
    LinkedProtocol.Run(input,line=>{
        if(line.StartsWith("{\"type\":\"ack\""))Check(frames.Count>0&&line==JsonSerializer.Serialize(new{type="ack",seq=frames[^1].Seq}),"ack after apply");
        else Check(line==LinkedProtocol.Ready&&frames.Count==0&&replies.Count==0,"single ready before state");
        replies.Add(line);
    },frames.Add,()=>recoveries++);
}
var working=new{type="work",paused=false,end=nowAt()+25*60000L,left=0};
long nowAt()=>new DateTimeOffset(2026,12,20,12,30,0,TimeSpan.Zero).ToUnixTimeMilliseconds();
var held=new{type="rest",paused=true,end=0,left=119001};
foreach(var hero in Partner.All.Select(a=>a.Key).Concat(LinkedState.Teams)){
    foreach(string mood in new[]{"typing","ask","oops","mail","idle"}){
        Deliver(Frame(7,hero,status:mood,clock:working)+"\n");
        var state=frames.Single();
        Check(replies.Count==2&&state.Seq==7,"applied "+hero);
        Check(state.Count==(hero switch{"trio"=>3,"quartet"=>4,"quintet"=>5,_=>1}),"cast count");
        Check(state.Countdown!.Stamp(nowAt())=="25:00"&&state.Dark,"clock starts");
        Check(state.Countdown!.Done(working.end),"wait for DSH when expired");
        Check(state.Countdown!.Hero==(state.Count==1?hero:state.Count==3?"phoebe":"yaya"),"timer owner");
        Check(state.Message==null==(mood=="idle"),"no invented success");
        Check(Partner.Poses.Contains(state.Pose(Partner.Get(state.Speaker),0)),"image exists");
        if(mood!="idle")Check(state.Pose(Partner.Get(state.Speaker),12)==mood,"status takes priority");
        if(state.Count>1&&mood!="idle")Check(state.Speaker==(mood=="typing"?"phoebe":mood=="oops"?"nuo":"ai"),"correct role");
    }
}
Deliver(Frame(0,quiet:true,clock:held)+"\r\n"+Frame(2,quiet:true,clock:held)+"\n"+Frame(1)+"\n"+Frame(2)+"\n{\"type\":\"recover\"}\n{\"type\":\"stop\"}\n"+Frame(3)+"\n");
Check(frames.Count==2&&recoveries==1&&replies.Count==3,"duplicate and stale ignored; stop terminal");
Check(frames[0].Message==null&&frames[0].SameDisplay(frames[1]),"quiet, repeated display");
Check(frames[0].Countdown!.Stamp(working.end)=="02:00"&&frames[0].Countdown!.Rest,"paused rest");
Deliver("{\"type\":\"recover\"}\n"+Frame());
Check(frames.Count==0&&recoveries==0&&replies.Count==1,"no pre-state windows or partial command on EOF");
foreach(string raw in new[]{Frame(-1),Frame(character:"unknown"),Frame(style:"remote"),Frame(size:"large!"),Frame(status:"finished"),
    Frame(clock:new{type="work",paused=true,end=123,left=1}),Frame(clock:new{type="work",paused=false,end=100,left=1}),
    Frame(clock:new{type="work",paused=false,end=0,left=0}),Frame(clock:new{type="shell",paused=false,end=300,left=0}),
    Frame().Replace("\"seq\":1","\"seq\":1,\"seq\":4"),Frame().Replace("\"dark\":true","\"dark\":1"),
    Frame().Replace("\"v\":1","\"v\":2"),Frame().Replace("\"v\":1","\"v\":1,\"raw\":\"private\""),
    Frame().PadRight(4097),new string('x',20000),"[]","null","{\"type\":\"stop\",\"extra\":true}"}){
    Deliver(raw+"\n"+Frame(97).PadRight(4096)+"\n");
    Check(frames.Count==1&&frames[0].Seq==97&&replies.Count==2,"reject bad frames and recover");
}
Console.WriteLine($"PASS: {count} assertions including linked state, acknowledgements and closed action vocabulary.");
