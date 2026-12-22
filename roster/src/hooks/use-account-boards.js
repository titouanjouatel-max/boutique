import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { deleteAccountBoard } from "@/lib/accountBoards";

const HOME = "__workspace_home__";
const storageKey = (workspaceId) => "comptes_board_" + workspaceId;

export default function useAccountBoards({
  workspaceId,
  teamId,
  editable,
  resetSelection,
  onDeleted,
}) {
  const [boards, setBoards] = useState([]);
  const [selectedByWorkspace, setSelectedByWorkspace] = useState({});

  const workspaceBoards = boards.filter((b) => b.workspace_id === workspaceId);
  const selectedId =
    selectedByWorkspace[workspaceId] ?? localStorage.getItem(storageKey(workspaceId));
  const activeBoard =
    selectedId === HOME
      ? null
      : workspaceBoards.find((b) => b.id === selectedId) || workspaceBoards[0] || null;

  const enterWorkspace = (id) => {
    setSelectedByWorkspace((selected) => ({ ...selected, [id]: HOME }));
    resetSelection();
  };

  const selectBoard = (id) => {
    setSelectedByWorkspace((selected) => ({ ...selected, [workspaceId]: id }));
    localStorage.setItem(storageKey(workspaceId), id);
    resetSelection();
  };

  const manageBoard = async (action, name) => {
    if (!editable || !workspaceId) throw new Error("Action non autorisée.");
    const { AccountBoard } = base44.entities;

    if (action.type === "create") {
      const board = await AccountBoard.create({
        name,
        workspace_id: workspaceId,
        team_id: teamId,
      });
      setBoards((list) => [...list, board]);
      selectBoard(board.id);
    } else if (action.type === "rename") {
      await AccountBoard.update(action.board.id, { name });
      setBoards((list) => list.map((b) => (b.id === action.board.id ? { ...b, name } : b)));
    } else if (action.type === "delete") {
      const ids = await deleteAccountBoard(action.board);
      onDeleted(ids);
      setBoards((list) => list.filter((b) => b.id !== action.board.id));
      resetSelection();
    }
  };

  return { setBoards, workspaceBoards, activeBoard, enterWorkspace, selectBoard, manageBoard };
}
