import { useConfigurations, useDeleteConfiguration } from "@/hooks/use-configurations";
import { Link } from "wouter";
import { format } from "date-fns";
import { 
  Trash2, 
  Server, 
  ArrowRight, 
  Calendar,
  Box,
  Cpu
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function SavedConfigs() {
  const { data: configs, isLoading } = useConfigurations();
  const deleteConfig = useDeleteConfiguration();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (!configs || configs.length === 0) {
    return (
      <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
        <div className="bg-background w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
          <Box className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No configurations yet</h2>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
          Create your first node configuration to get started with the Base network.
        </p>
        <Link href="/configurator">
          <Button size="lg" className="shadow-lg shadow-primary/20">
            <Server className="w-4 h-4 mr-2" />
            Create Configuration
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Configurations</h1>
          <p className="text-muted-foreground">Manage your saved node setups.</p>
        </div>
        <Link href="/configurator">
          <Button>
            <Server className="w-4 h-4 mr-2" />
            New Config
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {configs.map((config) => (
          <Card key={config.id} className="group hover:border-primary/50 transition-all duration-300 hover:shadow-lg">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-lg font-bold">{config.name}</CardTitle>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3 mr-1" />
                  {config.createdAt && format(new Date(config.createdAt), "MMM d, yyyy")}
                </div>
              </div>
              <Badge variant={config.network === 'mainnet' ? 'default' : 'secondary'}>
                {config.network}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                <div className="space-y-1">
                  <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Client</span>
                  <div className="flex items-center font-medium">
                    <Cpu className="w-4 h-4 mr-2 text-primary" />
                    {config.client}
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Ports</span>
                  <div className="font-medium text-foreground/80">
                    RPC: {config.rpcPort}
                    <br />
                    Eng: {config.enginePort}
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2 flex justify-between border-t border-border/50 bg-muted/10">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete configuration?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the 
                      <strong> {config.name}</strong> configuration.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => deleteConfig.mutate(config.id)}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              
              <Link href={`/configurator?id=${config.id}`}>
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
                  View <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
