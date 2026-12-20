import { useState, useContext, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import MDEditor, { commands } from "@uiw/react-md-editor";
import rehypeSanitize from "rehype-sanitize";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import PublishIcon from "@mui/icons-material/Publish";

import handleError from "../../utils/handle-error";
import Result from "../../utils/result";
import { articleApi, myArticleApi } from "../../services/article-api";
import { imageApi } from "../../services/image-api";
import { ErrorSnackbarContext } from "../../contexts/ErrorSnackbarContext";
import { UserStatusContext } from "../../contexts/UserStatusContext";
import ArticleField from "./ArticleField";
import ArticleTitleInput from "./ArticleTitleInput";
import ArticleCategorySelector from "./ArticleCategorySelector";
import ArticleTagSelector from "./ArticleTagSelector";
import ArticleImageUploader from "./ArticleImageUploader";
import { FONT_FAMILY } from "../../theme/fonts";
import type { ErrorSnackbarContextProps } from "../../types/error-snackbar-context";
import type { Article, ArticleCategory, ArticleStatus, ArticleTag, ArticleView, NewArticle, UpdateArticle } from "../../types/article";
import type { Image } from "../../types/image";
import type { UserStatusContextProps } from "../../types/user-status-context";

function ArticleForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userStatus = useContext(UserStatusContext) as UserStatusContextProps;
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const openSnackbarRef = useRef(openSnackbar);
  useEffect(() => { openSnackbarRef.current = openSnackbar; }, [openSnackbar]);

  // The editor is behind ProtectedRoute, so the user is signed in
  const userId = userStatus.currentUserId ?? "";
  const [title, setTitle] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | null>(null);
  const articleCreatedRef = useRef<boolean>(false);

  const [selectedTags, setSelectedTags] = useState<Array<ArticleTag>>([]);
  const [uploadedImages, setUploadedImages] = useState<Array<Image>>([]);
  const [body, setBody] = useState<string>("");

  const { articleId } = useParams();
  useEffect(() => {
    if (!articleId && !articleCreatedRef.current) {
      // create an empty article to link image to the article
      articleCreatedRef.current = true;
      (async () => {
        const newArticle: NewArticle = {
          status: "draft",
        };
        const result = await articleApi.create(newArticle);
        if (result.isErr()) {
          handleError(result.unwrap(), navigate, openSnackbarRef.current, "top", "center");
          return;
        }

        const article = result.unwrap() as Article;
        navigate(`/editor/${article.id}`, { replace: true });
      })();
    } else if (articleId) {
      const getImages = async (articleId: string): Promise<Result<Array<Image>, null>> => {
        const result = await imageApi.all(articleId);

        if (result.isErr()) {
          handleError(result.unwrap(), navigate, openSnackbarRef.current, "top", "center");
          return Result.err(null);
        }

        return Result.ok(result.unwrap() as Array<Image>);
      };

      (async () => {
        // Drafts and private articles are only readable through /me
        const findArticleResult = await myArticleApi.find(articleId);

        if (findArticleResult.isErr()) {
          handleError(findArticleResult.unwrap(), navigate, openSnackbarRef.current, "top", "center");
          return;
        }

        const article = findArticleResult.unwrap() as ArticleView;
        setTitle(article.title);
        setBody(article.body);
        setSelectedCategory(article.category);
        setSelectedTags(article.tags);

        const getImagesResult = await getImages(articleId);

        if (getImagesResult.isErr()) {
          return;
        }

        setUploadedImages(getImagesResult.unwrap() as Array<Image>);
      })();
    }
  }, [articleId, navigate]);

  const updateArticle = async (articleId: string, articleStatus: ArticleStatus, categoryId: string | null): Promise<Result<Article, null>> => {
    const updatedArticle: UpdateArticle = {
      title,
      body,
      status: articleStatus,
      categoryId: categoryId,
    };

    const result = await articleApi.update(articleId, updatedArticle);

    if (result.isErr()) {
      handleError(result.unwrap(), navigate, openSnackbar, "top", "center");
      return Result.err(null);
    }

    const article = result.unwrap() as Article;
    return Result.ok(article);
  };

  const attachTags = async (articleId: string, selectedTags: Array<ArticleTag>): Promise<Result<null, null>> => {
    const result = await articleApi.attachTags(articleId, selectedTags.map((tag) => tag.id));

    if (result.isErr()) {
      handleError(result.unwrap(), navigate, openSnackbar, "top", "center");
      return Result.err(null);
    }

    return Result.ok(null);
  };

  // Articles are cached for up to 30 minutes, so have the pages showing this one fetch it again
  const invalidateArticle = (articleId: string) => {
    queryClient.invalidateQueries({ queryKey: ["articles", "detail", articleId] });
    queryClient.invalidateQueries({ queryKey: ["articles", "list"] });
  };

  const saveArticle = async (articleId: string, ArticleStatus: ArticleStatus) => {
    const categoryId = selectedCategory?.id ?? null;

    const updateArticleResult = await updateArticle(articleId, ArticleStatus, categoryId);
    if (updateArticleResult.isErr()) {
      return;
    }
    const article = updateArticleResult.unwrap() as Article;

    const articleTagsResult = await attachTags(article.id, selectedTags);
    // Even when attaching the tags failed, the article itself has been updated
    invalidateArticle(article.id);
    if (articleTagsResult.isErr()) {
      return;
    }

    return article;
  };

  const handlePublish = async () => {
    if (!articleId) {
      return;
    }

    const article = await saveArticle(articleId, "published");
    if (article) {
      navigate(`/myarticles`);
    }
  };

  const handleImageUpload = (filename: string, imageUrl: string) => {
    const imageMarkdown = `\n![${filename}](${imageUrl})\n`;
    setBody((prevBody) => {
      if (!prevBody) {
        return imageMarkdown;
      }

      return prevBody + imageMarkdown;
    });
  };

  const handleDeleteImage = (filename: string, imageUrl: string) => {
    const imageMarkdown = `\n![${filename}](${imageUrl})\n`;
    setBody((prevBody) => prevBody.replace(imageMarkdown, ""));
  };

  return (
    <>
      {/* Stacked on narrow screens, where the fields do not fit in one row */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        sx={{
          padding: 2,
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "flex-end" },
          gap: 2
        }}>
        <ArticleField>
          <ArticleTitleInput title={title} setTitle={setTitle} />
        </ArticleField>
        <ArticleField>
          <ArticleCategorySelector userId={userId} value={selectedCategory} onChange={setSelectedCategory} />
        </ArticleField>
        <ArticleField>
          <ArticleTagSelector userId={userId} value={selectedTags} onChange={setSelectedTags} />
        </ArticleField>
        <ArticleField>
          <ArticleImageUploader articleId={articleId} uploadedImages={uploadedImages} setUploadedImages={setUploadedImages} onImageUpload={handleImageUpload} onDeleteImage={handleDeleteImage} />
        </ArticleField>
        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
          <Button
            variant="outlined"
            endIcon={<PublishIcon />}
            onClick={handlePublish}>
            Publish
          </Button>
        </Stack>
      </Stack>
      <MDEditor
        value={body}
        onChange={(event) => setBody(event || "")}
        commands={[commands.help]}
        height={1200}
        previewOptions={{
          rehypePlugins: [rehypeSanitize],
          style: { fontFamily: FONT_FAMILY.article },
        }}
      />
    </>
  );
}

export default ArticleForm;
