import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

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
    refetchInterval: 5000, // Poll every 5 seconds
  });
}
