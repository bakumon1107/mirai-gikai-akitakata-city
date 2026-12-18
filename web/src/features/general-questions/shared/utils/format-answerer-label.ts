/**
 * 答弁者の見出しラベルを組み立てる。
 * 役職・氏名があればそれを使い、無ければ「{首長}・執行部」とする。
 */
export function formatAnswererLabel(
  topic: { answerer_role?: string | null; answerer_name?: string | null },
  executiveTitle: string
): string {
  const role = topic.answerer_role?.trim() ?? "";
  const name = topic.answerer_name?.trim() ?? "";

  if (role && name) return `${role} ${name}`;
  if (role) return role;
  if (name) return name;
  return `${executiveTitle}・執行部`;
}
