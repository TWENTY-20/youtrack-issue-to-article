import {Article, Attachment, Issue, IssueLink, Project} from "../entities/youtrack.ts";
import YouTrackApp from "../../../lib/youTrackApp.ts";
import {createArticleContent, createLinkedArticleContent} from "./Templates.ts";

export const createLinkedArticleRequest = (issue: Issue, includeExtras: boolean, includeLinks: boolean, issueLink: IssueLink[], summary: string, project: Project, article: Article) => {
    const articleTemplate = createLinkedArticleContent(issue, includeExtras, includeLinks, issueLink);

    return {
        method: 'POST',
        body: {
            project: {
                id: project.id,
            },
            summary: summary,
            reporter: {
                name: YouTrackApp.me.name,
                id: YouTrackApp.me.id,
            },
            content: articleTemplate,
            parentArticle: article
        }
    }
}

export const createLinkedParentArticleRequest = (issue: Issue, includeExtras: boolean, includeLinks: boolean, issueLink: IssueLink[], summary: string, project: Project) => {
    const articleTemplate = createLinkedArticleContent(issue, includeExtras, includeLinks, issueLink);

    return {
        method: 'POST',
        body: {
            project: {
                id: project.id,
            },
            summary: summary,
            reporter: {
                name: YouTrackApp.me.name,
                id: YouTrackApp.me.id,
            },
            content: articleTemplate,
        }
    }
}

export const createArticleRequest = (issue: Issue, includeExtras: boolean, summary: string, project: Project, article: Article) => {
    const articleTemplate = createArticleContent(issue, includeExtras);

    return {
        method: 'POST',
        body: {
            project: {
                id: project.id,
            },
            summary: summary,
            reporter: {
                name: YouTrackApp.me.name,
                id: YouTrackApp.me.id,
            },
            content: articleTemplate,
            parentArticle: article
        }
    }
}

export const createParentArticleRequest = (issue: Issue, includeExtras: boolean, summary: string, project: Project) => {
    const articleTemplate = createArticleContent(issue, includeExtras);

    return {
        method: 'POST',
        body: {
            project: {
                id: project.id,
            },
            summary: summary,
            reporter: {
                name: YouTrackApp.me.name,
                id: YouTrackApp.me.id,
            },
            content: articleTemplate,
        }
    }
}

export const createAttachmentRequest = (attachments: Attachment[], articleId: String) => {
    return {
        method: 'POST',
        body: {
            id: articleId,
            content: attachments
        }
    }
}