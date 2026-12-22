import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import AddRecruitmentAccountDialog from "@/components/crm/AddRecruitmentAccountDialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { DEFAULT_RECRUITMENT_ACCOUNT } from "@/lib/recruitmentAccounts";

const PAGE_SIZE = 50;

export default function RecruitmentAccountSelector({ teamId, selected, onSelect, editable }) {
  const queryClient = useQueryClient();
  const queryKey = ["recruitment-accounts", teamId];
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      base44.entities.RecruitmentAccount.filter(
        { team_id: teamId },
        { sort: "created_date", limit: PAGE_SIZE, cursor: pageParam }
      ),
    initialPageParam: undefined,
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
    enabled: !!teamId,
  });

  const accounts = [
    DEFAULT_RECRUITMENT_ACCOUNT,
    ...(query.data?.pages || []).flatMap((page) => page.items),
  ];
  if (!accounts.some((a) => a.id === selected.id)) accounts.push(selected);

  const handleCreated = (account) => {
    queryClient.invalidateQueries({ queryKey });
    onSelect(account);
  };

  return (
    <div className="mb-6 space-y-2">
      <div className="flex items-end gap-3 flex-wrap">
        <div className="w-full sm:w-72 space-y-2">
          <span
            id="recruitment-account-label"
            className="block text-sm text-muted-foreground"
          >
            Compte de recrutement
          </span>
          <Select
            value={selected.id}
            onValueChange={(id) => onSelect(accounts.find((a) => a.id === id))}
          >
            <SelectTrigger className="bg-card" aria-labelledby="recruitment-account-label">
              <span translate="no">{selected.name}</span>
            </SelectTrigger>
            <SelectContent className="app-theme">
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  <span translate="no">{account.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {editable && <AddRecruitmentAccountDialog onCreated={handleCreated} />}
        {query.hasNextPage && (
          <Button
            variant="ghost"
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            Afficher plus de comptes
          </Button>
        )}
      </div>
      {query.isLoading && (
        <p className="text-xs text-muted-foreground">Chargement des comptes…</p>
      )}
      {query.isError && (
        <p role="alert" className="text-sm text-destructive">
          Impossible de charger les comptes.{" "}
          <button type="button" className="underline" onClick={() => query.refetch()}>
            Réessayer
          </button>
        </p>
      )}
    </div>
  );
}
