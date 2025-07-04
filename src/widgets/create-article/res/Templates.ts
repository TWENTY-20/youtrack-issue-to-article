import { Issue, IssueLink } from "../entities/youtrack.ts";
import i18next from "../../../lib/i18n.ts";

const { t } = i18next;

const commentsSection = (issue: Issue) => {
    return issue.comments && issue.comments.length > 0
        ? issue.comments.map(c => {
            const commenter = `_${c.author.name}:_`;
            const commentBody = `${c.text || "_No text_"}`;

            const commentAttachments =
                c.attachments && c.attachments.length > 0
                    ? c.attachments
                        .map(a => t("Templates.commentAttachment", { name: a.name }))
                        .join("\n")
                    : null;

            return commentAttachments
                ? `\n${commenter}\n\n${commentBody}\n\n${commentAttachments}\n`
                : `\n${commenter}\n\n${commentBody}\n`;
        }).join("\n") : null;
}

export const createLinkedArticleContent = (
    issue: Issue,
    includeExtras: boolean,
    includeLinks: boolean,
    issueLinks: IssueLink[]
) => {

    const linksSection = () =>{
        let printLinks= "";
        for (const issueLink of issueLinks) {
            if (!issueLink.issues.map(issue => issue.summary) && issueLink.issues.map(issue => issue.summary) == null) continue;
            const type = issueLink.linkType.name;
            const names = issueLink.issues.map(issue => issue.summary);
            const ids = issueLink.issues.map(issue => issue.idReadable);

            for (let i = names.length - 1; i >= 0; i--) {
                 printLinks += `- ${type} [${names[i]}](${ids[i]})\n`;
            }
        }
        return printLinks;
    }

    let content = `${t("Templates.issueLink", {
        id: issue.idReadable,
        link: `/issue/${issue.idReadable}`})}
    ${t("Templates.title")}
${issue.summary}

${t("Templates.description")}
${issue.description || t("Templates.noDescription")}`;

    if (includeExtras) {
        content += `

${t("Templates.comments")}
${commentsSection(issue)}`;
    }

    if (includeLinks) {
        content += `

${t("Templates.links")}
${linksSection()}`;
    }

    return content;
};

export const createArticleContent = (
    issue: Issue,
    includeExtras: boolean,
) => {

    let content = `${t("Templates.issueLink", {
        id: issue.idReadable,
        link: `/issue/${issue.idReadable}`})}
    ${t("Templates.title")}
${issue.summary}

${t("Templates.description")}
${issue.description || t("Templates.noDescription")}`;

    if (includeExtras) {
        content += `

${t("Templates.comments")}
${commentsSection(issue)}`;
    }
    return content;
};
