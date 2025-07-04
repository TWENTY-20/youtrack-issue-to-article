import React, {useCallback, useEffect, useState} from "react";
import Loader from "@jetbrains/ring-ui-built/components/loader/loader";
import {handleCreateArticle} from "./Handler.ts";
import YouTrackApp, {host} from "../../../lib/youTrackApp.ts";
import {Article, Project} from "../entities/youtrack.ts";
import {getCurrentIssueComplete, getIssueLinks} from "../res/Getter.ts";
import {useTranslation} from "react-i18next";
import '@jetbrains/ring-ui-built/components/style.css';
import Button from '@jetbrains/ring-ui-built/components/button/button';
import Checkbox from "@jetbrains/ring-ui-built/components/checkbox/checkbox";
import Select from "@jetbrains/ring-ui-built/components/select/select";
import Input, {Size} from "@jetbrains/ring-ui-built/components/input/input";
import Text from "@jetbrains/ring-ui-built/components/text/text";
import {ArticleSelectItem} from "../entities/SelectItems.ts";
import i18n from "../../../lib/i18n.ts";
import Tooltip from "@jetbrains/ring-ui-built/components/tooltip/tooltip";
import useFetchPaginated from "./useFetchPaginated.tsx";
import {Directions} from "@jetbrains/ring-ui-built/components/popup/popup.consts";


const TOP_LEVEL_ARTICLE: ArticleSelectItem = {
    key: "__insert_top_level__",
    label: i18n.t("CreateArticle.selectTopLvl"),
    article: {summary:i18n.t("CreateArticle.selectTopLvl")} as Article
};

const issueId = YouTrackApp.entity?.id;
const currentIssue = await getCurrentIssueComplete(issueId);
const links = await getIssueLinks(issueId);

const CreateArticleTab = () => {
    const {t} = useTranslation();
    const placeholder = t("CreateArticle.placeholder");

    const [loading, setLoading] = useState<boolean>(false);
    const [title, setTitle] = useState<string>(currentIssue.summary);
    const [includeComments, setIncludeComments] = useState(true);
    const [includeAttachments, setIncludeAttachments] = useState<boolean>(true);
    const [includeLinks, setIncludeLinks] = useState<boolean>(true);
    const [project, setProject] = useState<Project>();
    const [article, setArticle] = useState<Article | undefined>();
    const {
        results: resultsProjects,
        setQuery: setProjectsQuery,
        loading: projectsLoading,
        fetchNextPage: fetchNextProjectPage,
    } = useFetchPaginated<Project>(`admin/projects?fields=id,name`);
    const {
        results: resultsArticle,
        setQuery: setArticleQuery,
        loading: articleLoading,
        fetchNextPage: fetchNextArticlePage,
    } = useFetchPaginated<Article>(`articles?fields=id,idReadable,summary,childArticles`, `&query=project:{${encodeURIComponent(currentIssue.project.name)}}`)

    useEffect(() => {
        const init = async () => {
            if (!currentIssue) return;

            setProject(currentIssue.project);

            if ((currentIssue.comments && currentIssue.comments.length > 0)) setIncludeComments(true);
            else setIncludeComments(false);

            if ((links.flatMap(l => l.issues) && links.flatMap(l => l.issues).length > 1)) setIncludeLinks(true);
            else setIncludeLinks(false);

            if (((currentIssue.attachments && currentIssue.attachments.length > 0))) setIncludeAttachments(true);
            else setIncludeAttachments(false);
        };
        init();
    }, []);

    const handleToggleComments = () => {
        setIncludeComments(prev => !prev);
    }

    const handleToggleAttachments = () => {
        setIncludeAttachments(prev => !prev);
    }

    const handleToggleLinks = () => {
        setIncludeLinks(prev => !prev);
    }


    const onClick = useCallback(async () => {
        setLoading(true);
        try {
            const appResponse = await handleCreateArticle(includeComments, includeAttachments, includeLinks, title, issueId, project, article);
            if (appResponse) {
                window.parent.location.href = `/articles/${appResponse.idReadable}`;
            } else {
                host.alert(t("CreateArticle.errorCreate"));
            }
        } catch (err) {
            host.alert(`Error: ${(err as Error).message}`);
        } finally {
            setLoading(false);
        }
    }, [includeComments, includeAttachments, includeLinks, title, issueId, project, article]);

    if (!currentIssue) {
        return <Loader message={t("CreateArticle.loadingIssue")}/>;
    }

    return (
        <div className={'h-full'}>
            {loading ?
                <Loader message={t("CreateArticle.creating")}/>
                :
                <div className={'flex flex-col gap-y-3.5'}>
                    <Input
                        label={t("CreateArticle.title")}
                        placeholder={placeholder}
                        value={title}
                        onChange={e => setTitle(e.currentTarget.value)}
                        onClear={() => setTitle("")}
                        error={title === "" ? t("CreateArticle.errorTitle") : undefined}
                        size={Size.FULL}
                    />
                    <Select
                        popupStyle={{maxWidth:"95%"}}
                        selectedLabel={t("CreateArticle.project")}
                        selected={
                            project
                                ? {
                                    key: project.id,
                                    label: project.name,
                                    project: project
                                }
                                : undefined
                        }
                        filter
                        onFilter={(filter: string) => setProjectsQuery(`&query=${encodeURIComponent(filter)}`)}
                        onLoadMore={() => {
                            if (!projectsLoading) fetchNextProjectPage();
                        }}
                        renderOptimization={false}
                        loading={projectsLoading}
                        data={resultsProjects.map(project => ({
                            key: project.id,
                            label: project.name,
                            project: project
                        }))}
                        onSelect={(selected: any) => {
                            setProject(selected?.project);
                            setArticleQuery(`&query=project:{${encodeURIComponent(selected.label)}}`);
                            setArticle(undefined);
                        }}
                        notFoundMessage={t("CreateArticle.projectNotFound")}
                        size={Size.FULL}
                        directions={[Directions.LEFT_BOTTOM]}
                    />
                    <Select
                        popupStyle={{maxWidth:"95%"}}
                        selectedLabel={t("CreateArticle.projectLevel")}
                        selected={
                            article
                                ? {
                                    key: article.id,
                                    label: article.summary,
                                    article: article
                                }
                                : TOP_LEVEL_ARTICLE
                        }
                        loading={resultsArticle ? articleLoading : false}
                        filter
                        onFilter={(filter: string) => setArticleQuery(`&query=${filter === "" ? "" : `{${encodeURIComponent(filter)}}+`}project:{${encodeURIComponent(project!.name)}}`)}
                        onLoadMore={()=> {if (!articleLoading) fetchNextArticlePage}}
                        renderOptimization={false}
                        data={[TOP_LEVEL_ARTICLE, ...resultsArticle.map(article => ({
                            key: article.id,
                            label: article.summary,
                            article: article
                        }))]}
                        onSelect={(selected: any) => {
                            if (!selected || selected.key === "__insert_top_level__") {
                                setArticle(undefined);
                            } else {
                                setArticle(selected.article);
                            }
                        }}
                        notFoundMessage={t("CreateArticle.articleNotFound")}
                        size={Size.FULL}
                        directions={[Directions.LEFT_BOTTOM]}
                    />

                    <div className={'flex flex-col'}>
                    <p className={'mt-4'}> <Text info size={Text.Size.S}>{t("CreateArticle.checkboxLbl")}</Text></p>
                    <div className="flex flex-row justify-between">
                        <Tooltip title={!(currentIssue.comments && currentIssue.comments.length > 0) ? t("CreateArticle.noComment") : undefined}>
                            <Checkbox
                                label={t("CreateArticle.comments")}
                                onChange={handleToggleComments}
                                checked={includeComments}
                                disabled={!(currentIssue.comments && currentIssue.comments.length > 0)}
                            />
                        </Tooltip>
                        <Tooltip
                            title={!(currentIssue.attachments && currentIssue.attachments.length > 0) ? t("CreateArticle.noAttachment") : undefined}>
                            <Checkbox
                                label={t("CreateArticle.attachments")}
                                onChange={handleToggleAttachments}
                                checked={includeAttachments}
                                disabled={!(currentIssue.attachments && currentIssue.attachments.length > 0)}
                            />
                        </Tooltip>
                        <Tooltip
                            title={!(links.flatMap(l => l.issues) && links.flatMap(l => l.issues).length > 1) ? t("CreateArticle.noLink") : undefined}>
                            <Checkbox
                                label={t("CreateArticle.links")}
                                onChange={handleToggleLinks}
                                checked={includeLinks}
                                disabled={!(links.flatMap(l => l.issues) && links.flatMap(l => l.issues).length > 1)}
                            />
                        </Tooltip>
                    </div>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                        <Button primary onClick={onClick} disabled={loading}>
                            {loading ? t("CreateArticle.creating") : t("CreateArticle.create")}
                        </Button>
                    </div>
                </div>
            }
        </div>
    );
};

export default CreateArticleTab;
