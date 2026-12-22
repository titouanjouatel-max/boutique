import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { categoryAncestorIds } from "@/lib/categoryActivity";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const SAVE_ERROR = "Enregistrement impossible. Réessayez.";

export function useCategoryActivity({ open, group, groups, teamId, actorName }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { id: groupId, board_id: boardId } = group;
  const busy = useRef(false);

  useEffect(() => {
    if (!open || !boardId) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    base44.entities.CategoryActivity.filter({ board_id: boardId }, "-created_date", 500)
      .then((rows) => {
        // Toute la branche : la catégorie et ses descendants.
        if (!cancelled) setItems(rows.filter((row) => row.ancestor_ids?.includes(groupId)));
      })
      .catch(() => !cancelled && setError("Chargement impossible. Réessayez."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, boardId, groupId]);

  /** `build` prépare les données (téléversement compris). Retourne `true` si enregistré. */
  const create = async (build) => {
    if (busy.current) return false;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const data = await build();
      const item = await base44.entities.CategoryActivity.create({
        group_id: groupId,
        ancestor_ids: categoryAncestorIds(groupId, groups),
        board_id: boardId,
        team_id: teamId,
        actor_name: actorName,
        ...data,
      });
      setItems((list) => [item, ...list]);
      return true;
    } catch {
      setError(SAVE_ERROR);
      return false;
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const addNote = (message) => create(async () => ({ type: "note", message }));

  const addFile = async (file) => {
    if (file.size > MAX_FILE_SIZE) {
      setError("Le fichier ne doit pas dépasser 10 Mo.");
      return false;
    }
    return create(async () => {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      return { type: "file", file_uri, file_name: file.name, message: "Fichier ajouté" };
    });
  };

  const download = async (item) => {
    setError("");
    try {
      const res = await base44.functions.invoke("categoryAttachmentUrl", {
        activity_id: item.id,
      });
      window.open(res.data.signed_url, "_blank", "noopener,noreferrer");
    } catch {
      setError("Téléchargement impossible. Réessayez.");
    }
  };

  return { items, loading, saving, error, addNote, addFile, download };
}
