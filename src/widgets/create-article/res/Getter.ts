import {Issue, IssueLink} from "../entities/youtrack.ts";
import {host} from "../../../lib/youTrackApp.ts";


export const getCurrentIssue = async (issueId: string): Promise<Issue | null> => {
    return host.fetchYouTrack(`issues/${issueId}?fields=id,idReadable,summary,description,project(id)`);
};

export const getCurrentIssueComplete = async (issueId: string | undefined): Promise<Issue> => {
    return host.fetchYouTrack(`issues/${issueId}?fields=id,idReadable,summary,description,attachments(name,url,extension,mimetype,base64Content),comments(text,author(name,id),attachments(name,url,extension,mimetype,base64Content)),project(id,name)`);
};

export const getCurrentIssueComments = async (issueId: string): Promise<Issue | null> => {
    return host.fetchYouTrack(`issues/${issueId}?fields=id,idReadable,summary,description,comments(text,author(name,id)),project(id)`);
};

export const getCurrentIssueAttachments = async (issueId: string): Promise<Issue | null> => {
    return host.fetchYouTrack(`issues/${issueId}?fields=id,idReadable,summary,description,attachments(name,url,extension,mimetype,base64Content),project(id)`);
}

export const getIssueLinks = async (issueId: string | undefined): Promise<IssueLink[]> => {
    return host.fetchYouTrack(`issues/${issueId}/links?fields=idReadable,issues(idReadable,summary),linkType(name)`);
}