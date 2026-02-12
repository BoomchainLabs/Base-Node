import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Configuration Routes
  app.get(api.configurations.list.path, async (req, res) => {
    const configs = await storage.getConfigurations();
    res.json(configs);
  });

  app.get(api.configurations.get.path, async (req, res) => {
    const config = await storage.getConfiguration(Number(req.params.id));
    if (!config) {
      return res.status(404).json({ message: 'Configuration not found' });
    }
    res.json(config);
  });

  app.post(api.configurations.create.path, async (req, res) => {
    try {
      const input = api.configurations.create.input.parse(req.body);
      const config = await storage.createConfiguration(input);
      res.status(201).json(config);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.configurations.delete.path, async (req, res) => {
    await storage.deleteConfiguration(Number(req.params.id));
    res.status(204).send();
  });

  // RPC Status Proxy
  app.get(api.rpc.status.path, async (req, res) => {
    const network = (req.query.network as string) || 'mainnet';
    const rpcUrl = network === 'mainnet' 
      ? 'https://mainnet.base.org' 
      : 'https://sepolia.base.org';

    try {
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_getBlockByNumber',
          params: ['latest', false],
          id: 1,
        }),
      });

      if (!response.ok) {
        throw new Error(`RPC failed: ${response.statusText}`);
      }

      const data = await response.json();
      const block = data.result;

      if (!block) {
        throw new Error('No block data returned');
      }

      res.json({
        blockNumber: parseInt(block.number, 16).toString(),
        gasPrice: '0', // Base uses EIP-1559 mostly, simple proxy for now
        timestamp: new Date(parseInt(block.timestamp, 16) * 1000).toISOString(),
        network,
      });
    } catch (error) {
      console.error('RPC Error:', error);
      // Fallback/Simulation if RPC fails (good for dev)
      res.json({
        blockNumber: '12345678',
        gasPrice: '100000000',
        timestamp: new Date().toISOString(),
        network: network + ' (Simulated - RPC Error)',
      });
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const configs = await storage.getConfigurations();
  if (configs.length === 0) {
    await storage.createConfiguration({
      name: "My Base Mainnet Node",
      network: "mainnet",
      client: "geth",
      rpcPort: 8545,
      enginePort: 8551
    });
    await storage.createConfiguration({
      name: "Testnet Experiment",
      network: "sepolia",
      client: "reth",
      rpcPort: 9545,
      enginePort: 9551
    });
  }
}
