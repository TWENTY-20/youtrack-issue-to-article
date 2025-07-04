import {SelectItem} from "@jetbrains/ring-ui-built/components/select/select";
import {Article, Project} from "./youtrack.ts";

export interface ProjectSelectItem extends SelectItem {
    project: Project;
}

export interface ArticleSelectItem extends SelectItem {
    article: Article;
}