import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertConfigurationSchema } from "@shared/schema";
import { useCreateConfiguration } from "@/hooks/use-configurations";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Server, 
  Network, 
  HardDrive, 
  Save, 
  ChevronRight, 
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Download
} from "lucide-react";
import { cn } from "@/lib/utils";

import { CodeBlock } from "@/components/CodeBlock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Extend schema for form validation
const formSchema = insertConfigurationSchema.extend({
  rpcPort: z.coerce.number().min(1024).max(65535),
  enginePort: z.coerce.number().min(1024).max(65535),
});

type FormValues = z.infer<typeof formSchema>;

const STEPS = [
  { id: "network", title: "Network", icon: Network },
  { id: "client", title: "Execution Client", icon: Server },
  { id: "ports", title: "Configuration", icon: HardDrive },
  { id: "review", title: "Review & Generate", icon: CheckCircle2 },
];

export default function Configurator() {
  const [step, setStep] = useState(0);
  const [generatedConfig, setGeneratedConfig] = useState<{ compose: string; env: string } | null>(null);
  const { toast } = useToast();
  const createConfig = useCreateConfiguration();

  const downloadFile = (content: string, filename: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "My Base Node",
      network: "mainnet",
      client: "geth",
      rpcPort: 8545,
      enginePort: 8551,
    },
  });

  const watchAll = form.watch();

  const generatePreview = () => {
    const { network, client, rpcPort, enginePort } = watchAll;
    
    const envContent = `
# Base Node Environment
NETWORK=${network}
CLIENT=${client}
RPC_PORT=${rpcPort}
ENGINE_PORT=${enginePort}
DATA_DIR=./data
    `.trim();

    const composeContent = `
version: '3.8'

services:
  op-node:
    image: us-docker.pkg.dev/oplabs-tools-artifacts/images/op-node:latest
    command:
      - op-node
      - --l2=http://execution:8551
      - --l2.jwt-secret=/shared/jwt.hex
      - --network=${network}
      - --rpc.addr=0.0.0.0
      - --rpc.port=${rpcPort}
    ports:
      - "${rpcPort}:${rpcPort}"
    volumes:
      - jwt:/shared

  execution:
    image: ${
      client === 'geth' ? 'ethereum/client-go:stable' : 
      client === 'reth' ? 'ghcr.io/paradigmxyz/reth:stable' : 
      'nethermind/nethermind:latest'
    }
    ports:
      - "${enginePort}:${enginePort}"
    volumes:
      - ./data:/data
      - jwt:/shared
    command:
      - --authrpc.port=${enginePort}
      - --authrpc.jwtsecret=/shared/jwt.hex
      - --${network}

volumes:
  jwt:
    `.trim();

    setGeneratedConfig({ compose: composeContent, env: envContent });
  };

  const nextStep = async () => {
    const fieldsToValidate = 
      step === 0 ? ['network'] :
      step === 1 ? ['client'] :
      step === 2 ? ['name', 'rpcPort', 'enginePort'] : [];

    // @ts-ignore - Trigger validation for specific fields
    const valid = await form.trigger(fieldsToValidate as any);
    
    if (valid) {
      if (step === 2) generatePreview();
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const onSubmit = async () => {
    try {
      await createConfig.mutateAsync(watchAll);
      toast({
        title: "Configuration Saved",
        description: "Your node configuration has been saved successfully.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save configuration.",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Node Configurator</h1>
        <p className="text-muted-foreground">Follow the steps to generate your Base node configuration files.</p>
      </div>

      <div className="flex justify-between items-center relative">
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-border -z-10" />
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const isActive = i === step;
          const isCompleted = i < step;
          
          return (
            <div key={s.id} className="flex flex-col items-center gap-2 bg-background px-2">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                isActive ? "border-primary bg-primary text-primary-foreground scale-110" :
                isCompleted ? "border-primary bg-background text-primary" :
                "border-muted bg-background text-muted-foreground"
              )}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={cn(
                "text-xs font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}>{s.title}</span>
            </div>
          );
        })}
      </div>

      <Card className="border-border shadow-lg">
        <CardContent className="p-6 md:p-8 min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold">Select Network</h2>
                  <RadioGroup 
                    onValueChange={(val) => form.setValue("network", val as any)} 
                    defaultValue={watchAll.network}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div className="relative">
                      <RadioGroupItem value="mainnet" id="mainnet" className="peer sr-only" />
                      <Label
                        htmlFor="mainnet"
                        className="flex flex-col h-full items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                      >
                        <div className="w-full text-center space-y-2">
                          <span className="text-lg font-bold">Mainnet</span>
                          <p className="text-sm text-muted-foreground font-normal">
                            Connect to the live Base production network. Real funds, real transactions.
                          </p>
                        </div>
                        <div className="mt-4 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
                          Production
                        </div>
                      </Label>
                    </div>

                    <div className="relative">
                      <RadioGroupItem value="sepolia" id="sepolia" className="peer sr-only" />
                      <Label
                        htmlFor="sepolia"
                        className="flex flex-col h-full items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                      >
                        <div className="w-full text-center space-y-2">
                          <span className="text-lg font-bold">Sepolia</span>
                          <p className="text-sm text-muted-foreground font-normal">
                            Test network for development and experimentation. No real value.
                          </p>
                        </div>
                        <div className="mt-4 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs font-medium">
                          Testnet
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold">Select Execution Client</h2>
                  <RadioGroup 
                    onValueChange={(val) => form.setValue("client", val)} 
                    defaultValue={watchAll.client}
                    className="space-y-4"
                  >
                    {[
                      { id: 'geth', name: 'Geth (Go-Ethereum)', desc: 'Official Go implementation. Most popular, stable.' },
                      { id: 'reth', name: 'Reth (Rust)', desc: 'Built in Rust. High performance, modular, friendly.' },
                      { id: 'nethermind', name: 'Nethermind (C#)', desc: 'Built in C# .NET. Enterprise ready, highly configurable.' }
                    ].map((c) => (
                      <div key={c.id} className="flex items-center space-x-2">
                        <RadioGroupItem value={c.id} id={c.id} className="peer sr-only" />
                        <Label
                          htmlFor={c.id}
                          className="flex flex-1 items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all"
                        >
                          <div>
                            <div className="font-semibold text-base">{c.name}</div>
                            <div className="text-sm text-muted-foreground">{c.desc}</div>
                          </div>
                          <CheckCircle2 className="w-5 h-5 opacity-0 peer-data-[state=checked]:opacity-100 text-primary transition-opacity" />
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold">Node Configuration</h2>
                  
                  <div className="grid gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Configuration Name</Label>
                      <Input 
                        id="name" 
                        placeholder="My Base Node"
                        {...form.register("name")}
                        className="text-lg py-6"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="rpcPort">RPC Port</Label>
                        <Input 
                          id="rpcPort" 
                          type="number" 
                          {...form.register("rpcPort")}
                        />
                        <p className="text-xs text-muted-foreground">Default: 8545</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="enginePort">Engine Port</Label>
                        <Input 
                          id="enginePort" 
                          type="number" 
                          {...form.register("enginePort")} 
                        />
                        <p className="text-xs text-muted-foreground">Default: 8551</p>
                      </div>
                    </div>

                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Hardware Reminder</AlertTitle>
                      <AlertDescription>
                        Ensure you have at least 16GB RAM and a fast NVMe SSD with 2TB+ storage.
                      </AlertDescription>
                    </Alert>
                  </div>
                </div>
              )}

              {step === 3 && generatedConfig && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold">Review Configuration</h2>
                    <Button 
                      onClick={onSubmit} 
                      disabled={createConfig.isPending}
                      className="gap-2"
                    >
                      {createConfig.isPending ? "Saving..." : "Save Configuration"}
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>

                  <Tabs defaultValue="compose" className="w-full">
                    <div className="flex items-center justify-between mb-4">
                      <TabsList className="grid w-72 grid-cols-2">
                        <TabsTrigger value="compose">docker-compose.yml</TabsTrigger>
                        <TabsTrigger value="env">.env</TabsTrigger>
                      </TabsList>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="gap-2"
                          onClick={() => downloadFile(generatedConfig.compose, "docker-compose.yml")}
                        >
                          <Download className="w-4 h-4" /> Download YAML
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="gap-2"
                          onClick={() => downloadFile(generatedConfig.env, ".env")}
                        >
                          <Download className="w-4 h-4" /> Download ENV
                        </Button>
                      </div>
                    </div>
                    <TabsContent value="compose" className="mt-0">
                      <CodeBlock 
                        code={generatedConfig.compose} 
                        language="yaml" 
                        filename="docker-compose.yml"
                      />
                    </TabsContent>
                    <TabsContent value="env" className="mt-4">
                      <CodeBlock 
                        code={generatedConfig.env} 
                        language="bash" 
                        filename=".env"
                      />
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
        <CardFooter className="flex justify-between p-6 md:p-8 bg-muted/20 border-t border-border">
          <Button 
            variant="outline" 
            onClick={prevStep} 
            disabled={step === 0}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          
          {step < STEPS.length - 1 ? (
            <Button onClick={nextStep} className="gap-2">
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button variant="outline" onClick={() => window.print()}>
              Print Guide
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
