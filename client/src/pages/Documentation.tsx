import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/CodeBlock";
import { Info, AlertTriangle, CheckCircle, Terminal, Box } from "lucide-react";

function DocSection({ title, id, children }: { title: string; id: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24 space-y-4 mb-12">
      <h2 className="text-2xl font-bold tracking-tight border-b border-border pb-2">{title}</h2>
      <div className="text-base text-muted-foreground leading-7 space-y-4">
        {children}
      </div>
    </div>
  );
}

export default function Documentation() {
  return (
    <div className="grid lg:grid-cols-[240px_1fr] gap-8">
      {/* Table of Contents - Sticky Sidebar */}
      <aside className="hidden lg:block sticky top-24 h-[calc(100vh-8rem)]">
        <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-primary">On this page</h4>
        <nav className="space-y-2 text-sm">
          <a href="#intro" className="block text-muted-foreground hover:text-foreground transition-colors">Introduction</a>
          <a href="#hardware" className="block text-muted-foreground hover:text-foreground transition-colors">Hardware Requirements</a>
          <a href="#usage" className="block text-muted-foreground hover:text-foreground transition-colors">Usage Guide</a>
          <a href="#syncing" className="block text-muted-foreground hover:text-foreground transition-colors">Syncing Status</a>
          <a href="#troubleshooting" className="block text-muted-foreground hover:text-foreground transition-colors">Troubleshooting</a>
        </nav>
      </aside>

      <ScrollArea className="h-full">
        <div className="max-w-3xl">
          <div className="mb-10 space-y-4">
            <Badge variant="outline" className="mb-2">v1.2.3</Badge>
            <h1 className="text-4xl font-bold tracking-tight">Base Node Documentation</h1>
            <p className="text-xl text-muted-foreground">
              Complete guide to running a secure, low-cost Ethereum L2 node on the OP Stack.
            </p>
          </div>

          <DocSection title="Introduction" id="intro">
            <p>
              Base is a secure, low-cost, developer-friendly Ethereum L2 built to bring the next billion users onchain. 
              It is built on Optimism’s open-source <strong>OP Stack</strong>.
            </p>
            <Card className="p-4 bg-primary/5 border-primary/20 flex gap-4 items-start my-4">
              <Info className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <p className="text-sm">
                This documentation covers the Docker builds relevant to running your own node on the Base network.
              </p>
            </Card>
          </DocSection>

          <DocSection title="Hardware Requirements" id="hardware">
            <p>We recommend the following configuration to ensure your node runs smoothly:</p>
            <ul className="grid gap-4 sm:grid-cols-2 mt-4">
              <li className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border">
                <div className="p-2 rounded bg-muted">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <strong className="block text-foreground">CPU</strong>
                  <span>Modern multi-core CPU with good single-core performance</span>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border">
                <div className="p-2 rounded bg-muted">
                  <Box className="w-5 h-5" />
                </div>
                <div>
                  <strong className="block text-foreground">RAM</strong>
                  <span>16 GB minimum (32 GB recommended)</span>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border">
                <div className="p-2 rounded bg-muted">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <strong className="block text-foreground">Storage</strong>
                  <span>NVMe SSD required. Enough for (2 * chain_size) + snapshot + 20% buffer</span>
                </div>
              </li>
            </ul>
            <div className="mt-4 p-4 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-700 dark:text-orange-400 text-sm flex gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <p>
                <strong>AWS EBS Warning:</strong> If using Amazon EBS, ensure `io2 block express` is used to avoid latency issues during sync.
              </p>
            </div>
          </DocSection>

          <DocSection title="Usage" id="usage">
            <p className="mb-4">Follow these steps to start your node:</p>
            <ol className="list-decimal pl-5 space-y-4 marker:text-primary marker:font-bold">
              <li>
                <p>Ensure you have an Ethereum L1 full node RPC available.</p>
              </li>
              <li>
                <p>Configure your <code>.env</code> file (or use our Configurator).</p>
              </li>
              <li>
                <p>Run the docker compose command:</p>
                <CodeBlock code="docker compose up --build" language="bash" className="mt-2" />
              </li>
            </ol>
            
            <p className="mt-6">Verify your node is running:</p>
            <CodeBlock 
              code={`curl -d '{"id":0,"jsonrpc":"2.0","method":"eth_getBlockByNumber","params":["latest",false]}' \\
  -H "Content-Type: application/json" http://localhost:8545`} 
              language="bash" 
              className="mt-2"
            />
          </DocSection>

          <DocSection title="Syncing" id="syncing">
            <p>
              Sync speed depends heavily on your L1 node. You can check sync status with this command:
            </p>
            <CodeBlock 
              code={`echo Latest synced block behind by: \\
$((($( date +%s )-\\
$( curl -s -d '{"id":0,"jsonrpc":"2.0","method":"optimism_syncStatus"}' \\
   -H "Content-Type: application/json" http://localhost:7545 |
   jq -r .result.unsafe_l2.timestamp))/60)) minutes`} 
              language="bash" 
              className="mt-2"
            />
          </DocSection>

          <DocSection title="Troubleshooting" id="troubleshooting">
            <p>
              If you encounter issues, join the Base Discord or open a GitHub issue.
            </p>
            <div className="flex gap-4 mt-4">
              <a 
                href="https://discord.gg/buildonbase" 
                target="_blank" 
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#5865F2] text-white hover:bg-[#4752C4] transition-colors font-medium"
              >
                Join Discord
              </a>
              <a 
                href="https://github.com/base-org/node/issues" 
                target="_blank" 
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-card border border-border hover:bg-muted transition-colors font-medium"
              >
                GitHub Issues
              </a>
            </div>
          </DocSection>
        </div>
      </ScrollArea>
    </div>
  );
}
