import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import readRecruitmentLeads from "@/lib/readRecruitmentLeads";
import { recruitmentScope } from "@/lib/recruitmentAccounts";

const PAGE_SIZE = 50;

export const teamIdOf = (user) => user?.team_id || user?.id;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const countsOf = (r) =>
  Object.fromEntries((r?.rows || []).map((row) => [row.stage || "Nouveau", row.count]));

export default function useCrmLeads(user, accountId) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const teamId = teamIdOf(user);
  const scope = recruitmentScope(teamId, accountId);
  const key = ["crm-account-leads-v2", user?.id, teamId, accountId];
  const enabled = !!teamId && !!accountId;

  const term = escapeRegex(search.trim());
  const matches = { $regex: term, $options: "i" };
  const filter = term
    ? { $and: [scope, { $or: [{ handle: matches }, { niche: matches }] }] }
    : scope;

  const listKey = [...key, "list", term];
  const list = useInfiniteQuery({
    queryKey: listKey,
    queryFn: ({ pageParam }) =>
      readRecruitmentLeads(teamId, accountId, filter, {
        sort: "-created_date",
        limit: PAGE_SIZE,
        cursor: pageParam,
      }),
    initialPageParam: undefined,
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
    enabled,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const aggregate = (query) => base44.entities.CrmLead.aggregate({ query, groupBy: "stage" });
  const totals = useQuery({
    queryKey: [...key, "stages"],
    queryFn: () => aggregate(scope),
    enabled,
  });
  const filteredTotals = useQuery({
    queryKey: [...key, "stages", term],
    queryFn: () => aggregate(filter),
    enabled: enabled && !!term,
  });
  const stageCounts = countsOf(totals.data);
  const pipelineCounts = term ? countsOf(filteredTotals.data) : stageCounts;

  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });
  const access = async (payload) => {
    const res = await base44.functions.invoke("crmLeadAccess", {
      ...payload,
      account_id: accountId,
    });
    return res.data;
  };

  const createLead = useMutation({
    mutationFn: (data) => access({ action: "create", data }),
    onSuccess: invalidate,
  });

  const updateLead = useMutation({
    mutationFn: ({ id, data, order }) => access({ action: "update", id, data, order }),
    onMutate: async ({ id, data, order }) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData(listKey);
      const ranks = new Map((order || []).map((leadId, index) => [leadId, index]));
      queryClient.setQueryData(
        listKey,
        (current) =>
          current && {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              items: page.items.map((lead) => ({
                ...lead,
                ...(lead.id === id ? data : {}),
                ...(ranks.has(lead.id) ? { sort_order: ranks.get(lead.id) } : {}),
              })),
            })),
          }
      );
      return { previous, listKey };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(context.listKey, context.previous);
    },
    onSettled: invalidate,
  });

  const deleteLead = useMutation({
    mutationFn: (id) => access({ action: "delete", id }),
    onSuccess: invalidate,
  });

  const addNote = useMutation({
    mutationFn: (note) =>
      access({
        action: "note",
        lead_id: note.lead_id,
        note: { timestamp: new Date().toISOString(), ...note },
      }),
    onSuccess: (_result, note) =>
      queryClient.invalidateQueries({ queryKey: ["crm-notes", note.lead_id] }),
  });

  const error = list.error || totals.error || (term ? filteredTotals.error : null);
  // Jamais de données d'un montage précédent ni d'une liste en erreur.
  const ready = list.isFetchedAfterMount && !list.error;

  return {
    leads: ready ? (list.data?.pages || []).flatMap((page) => page.items) : [],
    isLoading: list.isLoading || totals.isLoading || (!!term && filteredTotals.isLoading),
    error,
    teamId,
    accountId,
    scope,
    key,
    stageCounts,
    pipelineCounts,
    search,
    setSearch,
    hasMore: !!list.hasNextPage,
    loadingMore: list.isFetchingNextPage,
    loadMore: () => list.fetchNextPage(),
    createLead,
    updateLead,
    deleteLead,
    addNote,
    invalidate,
  };
}
