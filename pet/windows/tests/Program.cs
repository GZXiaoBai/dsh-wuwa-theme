using System.Reflection.Metadata;
using System.Drawing;
using System.Text;
using System.Text.Json;
using QuintetPet;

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
Check(Enumerable.Range(0,5).Select(i=>Anchor.Dock(screen,230,250,i,true)).Distinct().Count()==5,"five placements");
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
