import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertConfiguration } from "@shared/schema";
import { z } from "zod";

// RPC Status Hook
export function useRpcStatus(network?: 'mainnet' | 'sepolia') {
  return useQuery({
    queryKey: [api.rpc.status.path, network],
    queryFn: async () => {
      const url = network 
        ? `${api.rpc.status.path}?network=${network}`
        : api.rpc.status.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch RPC status");
      return api.rpc.status.responses[200].parse(await res.json());
    },
    refetchInterval: 10000, 
  });
}

// RPC History Hook
export function useRpcHistory(network?: 'mainnet' | 'sepolia') {
  return useQuery({
    queryKey: [api.rpc.history.path, network],
    queryFn: async () => {
      const url = network 
        ? `${api.rpc.history.path}?network=${network}`
        : api.rpc.history.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch RPC history");
      return api.rpc.history.responses[200].parse(await res.json());
    },
    refetchInterval: 30000,
  });
}

// Configurations Hooks
export function useConfigurations() {
  return useQuery({
    queryKey: [api.configurations.list.path],
    queryFn: async () => {
      const res = await fetch(api.configurations.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch configurations");
      return api.configurations.list.responses[200].parse(await res.json());
    },
  });
}

export function useConfiguration(id: number) {
  return useQuery({
    queryKey: [api.configurations.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.configurations.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch configuration");
      return api.configurations.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertConfiguration) => {
      const validated = api.configurations.create.input.parse(data);
      const res = await fetch(api.configurations.create.path, {
        method: api.configurations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.configurations.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create configuration");
      }
      return api.configurations.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.configurations.list.path] });
    },
  });
}

export function useDeleteConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.configurations.delete.path, { id });
      const res = await fetch(url, {
        method: api.configurations.delete.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Configuration not found");
        throw new Error("Failed to delete configuration");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.configurations.list.path] });
    },
  });
}
