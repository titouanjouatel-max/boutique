import { MessageSquare } from "lucide-react";
import ManagerSelect from "@/components/team/ManagerSelect";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CRM_STATUSES } from "@/lib/crmStatus";
import { proxyImage } from "@/lib/imgProxy";

export default function ManagedLeadsTable({
  leads,
  onStatusChange,
  onManagerChange,
  members = [],
  editable = true,
}) {
  return (
    <TooltipProvider>
      <div className="border rounded-xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Compte</TableHead>
              <TableHead className="w-52">Statut</TableHead>
              <TableHead className="w-48">Responsable</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {lead.profile_pic_url ? (
                      <img
                        src={proxyImage(lead.profile_pic_url, 72)}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-muted" />
                    )}
                    <span className="text-sm font-medium">{`@${lead.username}`}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Select
                    value={lead.crm_status || "a_contacter"}
                    onValueChange={(value) => onStatusChange(lead, value)}
                    disabled={!editable}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="app-theme">
                      {CRM_STATUSES.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <ManagerSelect
                    members={members}
                    value={lead.manager_id}
                    onChange={(id) => onManagerChange(lead, id)}
                    disabled={!editable}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Ouvrir le CRM">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Ouvrir le CRM</TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
