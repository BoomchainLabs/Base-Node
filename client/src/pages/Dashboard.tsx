import { useRpcStatus, useRpcHistory } from "@/hooks/use-configurations";
import { Link } from "wouter";
import { ArrowRight, Server, Activity, Clock, Box, ShieldCheck, Zap, BookOpen, Terminal } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  loading, 
  subtext,
  status = "normal"
}: { 
  title: string; 
  value: string; 
  icon: any; 
  loading: boolean;
  subtext?: string;
  status?: "normal" | "success" | "warning";
}) {
  return (
    <Card className="relative overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={cn(
          "h-4 w-4",
          status === "success" ? "text-green-500" : status === "warning" ? "text-yellow-500" : "text-primary"
        )} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-8 w-24 bg-muted animate-pulse rounded" />
        ) : (
          <>
            <div className="text-2xl font-bold tracking-tight">{value}</div>
            {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: status, isLoading } = useRpcStatus('mainnet');
  const { data: history } = useRpcHistory('mainnet');

  const chartData = history?.map(h => ({
    time: new Date(h.timestamp!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    latency: h.latency
  })).reverse() || [];

  const stats = [
    {
      title: "Latest Block",
      value: status ? `#${Number(status.blockNumber).toLocaleString()}` : "---",
      icon: Box,
      subtext: "Mainnet Head",
      status: "normal" as const
    },
    {
      title: "Node Latency",
      value: status ? `${status.latency}ms` : "---",
      icon: Zap,
      subtext: "Network Response",
      status: (status?.latency ?? 0) < 200 ? "success" as const : "warning" as const
    },
    {
      title: "System Health",
      value: status?.isHealthy ? "Operational" : "Checking...",
      icon: ShieldCheck,
      subtext: status?.isHealthy ? "All systems go" : "Connecting to RPC",
      status: status?.isHealthy ? "success" as const : "warning" as const
    }
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row gap-6 md:items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent pb-1">
              Base Node Companion
            </h1>
            <p className="text-muted-foreground text-lg mt-2 max-w-2xl">
              Real-time monitoring and deployment toolkit for Base node operators.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/configurator">
              <Button size="lg" className="shadow-lg shadow-primary/20">
                Setup Node <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <StatCard 
              title={stat.title} 
              value={stat.value} 
              icon={stat.icon}
              loading={isLoading}
              subtext={stat.subtext}
              status={stat.status}
            />
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Network Latency (ms)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="time" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}ms`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      itemStyle={{ color: "hsl(var(--primary))" }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="latency" 
                      stroke="hsl(var(--primary))" 
                      fillOpacity={1} 
                      fill="url(#colorLatency)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  Gathering network data...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Terminal className="w-4 h-4 text-primary" />
              Live Network Logs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/10 dark:bg-black/40 rounded-lg p-4 font-mono text-xs h-[300px] overflow-hidden flex flex-col-reverse gap-2">
              <div className="text-green-500 opacity-80">{"[info]"} Syncing block #{status?.blockNumber}... OK</div>
              <div className="text-blue-400 opacity-60">{"[info]"} Peer discovered: 172.18.0.4:30303</div>
              <div className="text-muted-foreground opacity-40">{"[debug]"} P2P stack initialized</div>
              <div className="text-muted-foreground opacity-30">{"[debug]"} Executing chain transition...</div>
              <div className="text-muted-foreground opacity-20">{"[debug]"} State database loaded</div>
              <div className="text-muted-foreground opacity-10">{"[info]"} Starting Base Node v1.2.3</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="grid md:grid-cols-2 gap-6">
        <Link href="/configurator">
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Server className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Configure New Node</h3>
            <p className="text-muted-foreground">
              Generate a production-ready <code>docker-compose.yml</code> file tailored to your hardware and client preference.
            </p>
          </div>
        </Link>
        
        <Link href="/documentation">
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <BookOpen className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Setup Guide</h3>
            <p className="text-muted-foreground">
              Comprehensive hardware requirements, troubleshooting tips, and syncing strategies straight from the Base team.
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
