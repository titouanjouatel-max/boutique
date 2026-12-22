import { useState } from "react";
import {
  ACCOUNT_NAME_COLUMN,
  accountColumns,
  accountColumnType,
  accountNameColumns,
  accountNameVisible,
  accountStatusOptions,
  DEFAULT_ACCOUNT_COLUMNS,
} from "@/lib/accountColumns";
import { buildSuggestions } from "@/lib/columnSuggestions";

/**
 * Colonnes de comptes d'une catégorie, partagées par les vues Liste et Kanban.
 * `cellProps` va aux lignes et cartes, `headerProps(colonne)` aux en-têtes.
 */
export default function useGroupColumns({ group, accounts, actions, editable, defaultWidth }) {
  const [draftWidths, setDraftWidths] = useState({});

  const columns = accountColumns(group);
  const showAccountName = accountNameVisible(group);
  const accountNameType = accountColumnType(group, ACCOUNT_NAME_COLUMN);
  const byColumn = (list, read) => Object.fromEntries(list.map((c) => [c, read(c)]));

  const columnTypes = byColumn(columns, (c) => accountColumnType(group, c));
  const columnWidths = byColumn(
    columns,
    (c) => draftWidths[c] ?? group.column_widths?.[c] ?? defaultWidth
  );
  const statusOptionsByColumn = byColumn(
    columns.filter((c) => columnTypes[c] === "status"),
    (c) => accountStatusOptions(group, accounts, c)
  );

  // Garde le marqueur « nom masqué » quand la liste des colonnes change.
  const withNameState = (next) =>
    showAccountName ? next : accountNameColumns({ ...group, columns: next }, false);

  const setColumnType = (column, type) =>
    actions.updateGroup(group, { column_types: { ...group.column_types, [column]: type } });

  const hideAccountName = () =>
    actions.updateGroup(group, { columns: accountNameColumns(group, false) });

  const addColumn = (name, type) => {
    if (name.toLowerCase() === "accounts") {
      return actions.updateGroup(group, {
        columns: accountNameColumns(group, true),
        column_types: { ...group.column_types, [ACCOUNT_NAME_COLUMN]: type },
      });
    }
    return actions.updateGroup(group, {
      columns: withNameState([...new Set([...columns, name])]),
      column_types: { ...group.column_types, [name]: type },
    });
  };

  const saveStatusOptions = (column, options) =>
    column === ACCOUNT_NAME_COLUMN
      ? actions.updateGroup(group, {
          status_options_by_column: {
            ...group.status_options_by_column,
            [ACCOUNT_NAME_COLUMN]: options,
          },
        })
      : actions.updateStatusOptions(group, column, options);

  const headerProps = (column) => ({
    column,
    width: columnWidths[column],
    type: columnTypes[column],
    last: column === columns[columns.length - 1],
    editable,
    renamable: editable && !DEFAULT_ACCOUNT_COLUMNS.includes(column),
    onRename: (name) => actions.renameColumn(group, column, name),
    onTypeChange: (type) => setColumnType(column, type),
    onResize: (width) => setDraftWidths((widths) => ({ ...widths, [column]: width })),
    onResizeCommit: (width) => actions.updateColumnWidth(group, column, width),
    onRemove: () =>
      actions.updateGroup(group, { columns: withNameState(columns.filter((c) => c !== column)) }),
  });

  return {
    columns,
    showAccountName,
    accountNameType,
    withNameState,
    setColumnType,
    hideAccountName,
    addColumn,
    headerProps,
    accountNameProps: {
      accountNameType,
      accountNameStatusOptions: accountStatusOptions(group, accounts, ACCOUNT_NAME_COLUMN),
    },
    cellProps: {
      columns,
      columnTypes,
      columnWidths,
      statusOptionsByColumn,
      suggestions: buildSuggestions(columns, accounts),
      accountNameVisible: showAccountName,
      onSaveStatusOptions: saveStatusOptions,
    },
  };
}
