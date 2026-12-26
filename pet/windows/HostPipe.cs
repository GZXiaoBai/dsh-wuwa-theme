using Microsoft.Win32.SafeHandles;
using System.Collections.Concurrent;
using System.Runtime.InteropServices;
using System.Text;

namespace QuintetPet;

internal sealed class HostPipe : IDisposable
{
    // A GUI process has no console. Accept only the two pipe handles the
    // launcher redirected for this process. No socket or external listener.
    [DllImport("kernel32.dll",SetLastError=true)]
    static extern IntPtr GetStdHandle(int which);
    [DllImport("kernel32.dll",SetLastError=true)]
    static extern uint GetFileType(IntPtr file);
    static Stream Pipe(int which,FileAccess direction){
        IntPtr handle=GetStdHandle(which);
        if(handle==IntPtr.Zero||handle==(IntPtr)(-1)||GetFileType(handle)!=3)
            throw new IOException("DSH pipe unavailable.");
        return new FileStream(new SafeFileHandle(handle,ownsHandle:false),direction,4096,isAsync:false);
    }

    readonly BlockingCollection<string> output=new(32);
    readonly Thread sender;
    readonly Thread reader;
    readonly Action stop;
    int closing;
    public HostPipe(Action<LinkedState> apply,Action recover,Action shutdown){
        stop=shutdown;
        var input=Pipe(-10,FileAccess.Read);
        var stream=Pipe(-11,FileAccess.Write);
        sender=new Thread(()=>{
            try{
                using var writer=new StreamWriter(stream,new UTF8Encoding(false)){AutoFlush=true,NewLine="\n"};
                foreach(var message in output.GetConsumingEnumerable())writer.WriteLine(message);
            }catch(IOException){CloseUi();}
        }){IsBackground=true,Name="DSH pet output"};
        reader=new Thread(()=>{
            try{using(input)LinkedProtocol.Run(input,Send,apply,recover);}
            catch(Exception){/* Disconnect without logging payload or throwing a GUI prompt. */}
            finally{CloseUi();}
        }){IsBackground=true,Name="DSH pet input"};
        sender.Start();reader.Start();
    }

    void CloseUi(){
        if(Interlocked.Exchange(ref closing,1)==0)stop();
    }
    public void Send(string line){
        if(Volatile.Read(ref closing)!=0)return;
        try{if(!output.TryAdd(line))CloseUi();}
        catch(InvalidOperationException){/* already leaving */}
    }
    public void Dispose(){
        Interlocked.Exchange(ref closing,1);
        output.CompleteAdding();
        // A stopped host can never keep a UI message pump alive. The blocking
        // stdin read is on a background thread and cannot prevent process exit.
        sender.Join(300);
    }
}
