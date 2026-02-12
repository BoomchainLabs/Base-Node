import { useRpcStatus } from "@/hooks/use-configurations";
import { Link } from "wouter";
import { ArrowRight, Server, Activity, Clock, Box } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  loading, 
  subtext 
}: { 
  title: string; 
  value: string; 
  icon: any; 
  loading: boolean;
  subtext?: string;
}) {
  return (
    <Card className="relative overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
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
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl" />
    </Card>
  );
}

export default function Dashboard() {
  const { data: status, isLoading } = useRpcStatus('mainnet');

  const stats = [
    {
      title: "Latest Block",
      value: status ? `#${parseInt(status.blockNumber, 16).toLocaleString()}` : "---",
      icon: Box,
      subtext: "Mainnet Head"
    },
    {
      title: "Gas Price",
      value: status ? `${(parseInt(status.gasPrice, 16) / 1e9).toFixed(2)} Gwei` : "---",
      icon: Activity,
      subtext: "Current Average"
    },
    {
      title: "Network Time",
      value: status ? new Date(parseInt(status.timestamp, 16) * 1000).toLocaleTimeString() : "---",
      icon: Clock,
      subtext: "Latest Sync"
    }
  ];

  return (
    <div className="space-y-12">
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
              Deploy, configure, and manage your Base node with confidence. 
              The easiest way to join the Base network.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/documentation">
              <Button variant="outline" size="lg">Read Docs</Button>
            </Link>
            <Link href="/configurator">
              <Button size="lg" className="shadow-lg shadow-primary/20">
                Setup Node <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section>
        <div className="flex items-center gap-2 mb-6">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <h2 className="text-lg font-semibold">Network Status (Mainnet)</h2>
        </div>
        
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
              />
            </motion.div>
          ))}
        </div>
      </section>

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
                <Activity className="w-6 h-6" />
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
