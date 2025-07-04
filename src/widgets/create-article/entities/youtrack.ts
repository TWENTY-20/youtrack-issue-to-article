export interface Project{
    id: string;
    name: string;
}

export interface IssueLink{
    id: string;
    idReadable: string;
    linkType: IssueLinkType;
    issues: Issue[];
}

export interface IssueLinkType {
    name: string;
}

export interface Issue {
    id: string;
    idReadable: string;
    summary: string;
    description: string;
    attachments: Attachment[];
    comments: Comment[];
    project: Project;
}

export interface Attachment {
    name: string;
    url: string;
    base64Content: string;
    extension: string;
    mimetype: string;
}

export interface Comment {
    text: string;
    author: User;
    attachments: Attachment[];
}

export interface User{
    name: string;
    id: string;
}

export interface Article{
    id: string;
    idReadable: string;
    summary: string;
    childArticles: Article[];
}