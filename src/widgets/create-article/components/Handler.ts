import { host } from "../../../lib/youTrackApp.ts";
import {
    getCurrentIssue,
    getCurrentIssueAttachments,
    getCurrentIssueComments,
    getCurrentIssueComplete,
    getIssueLinks
} from "../res/Getter.ts";
import {
    createLinkedArticleRequest,
    createAttachmentRequest,
    createLinkedParentArticleRequest,
    createParentArticleRequest, createArticleRequest
} from "../res/Requests.ts";
import { Article, Project } from "../entities/youtrack.ts";
import i18next from "../../../lib/i18n.ts";

export const handleCreateArticle = async (
    includeComments: boolean,
    includeAttachments: boolean,
    includeLinks: boolean,
    summery: string,
    issueId: string | undefined,
    project: Project | undefined,
    article: Article | undefined
) => {
    const {t} = i18next;

    if (!issueId) throw new Error(t("Handler.errorIssueIdMissing", { id: issueId }));
    if (!project) throw new Error(t("Handler.errorProjectMissing"));
    if (summery === "") throw new Error(t("Handler.errorTitle"));

    let issue;
    if (includeAttachments && includeComments) issue = await getCurrentIssueComplete(issueId);
    else if (includeComments) issue = await getCurrentIssueComments(issueId);
    else if (includeAttachments) issue = await getCurrentIssueAttachments(issueId);
    else issue = await getCurrentIssue(issueId);

    if (!issue) throw new Error(t("Handler.errorIssueNotFound"));

    let appResponse;

    let issueLink;

    if (includeLinks) {
        issueLink = await getIssueLinks(issue.id);
        if (!issueLink) throw new Error(t("Handler.errorLinkedIssueNotFound"));

        if (article) {
            appResponse = await host.fetchYouTrack(
                "articles?fields=idReadable",
                createLinkedArticleRequest(issue, includeComments, includeLinks, issueLink, summery, project, article)
            ) as Article;
        }else{
            appResponse = await host.fetchYouTrack(
                "articles?fields=idReadable",
                createLinkedParentArticleRequest(issue, includeComments, includeLinks, issueLink, summery, project)
            ) as Article;
        }
    }else{
        if (article) {
            appResponse = await host.fetchYouTrack(
                "articles?fields=idReadable",
                createArticleRequest(issue, includeComments, summery, project, article)
            ) as Article;
        }else{
            appResponse = await host.fetchYouTrack(
                "articles?fields=idReadable",
                createParentArticleRequest(issue, includeComments, summery, project)
            ) as Article;
        }
    }





    if (issue.attachments !== undefined) {
        await host.fetchApp(`backend/addAttachmentToArticle`, createAttachmentRequest(issue.attachments, appResponse.idReadable));

        if (issue.comments !== undefined) {
            const comments = issue.comments;
            const cAttachments = comments.flatMap(c => c.attachments);

            let doubleAttachment = false;

            for (const attachment of issue.attachments) {
                for (const cAttachment of cAttachments) {
                    if (attachment === cAttachment) doubleAttachment = true;
                }
            }

            if (doubleAttachment) {
                await host.fetchApp('backend/addAttachmentToArticle', createAttachmentRequest(cAttachments, appResponse.idReadable));
            }
        }
    }

    return appResponse;
};
