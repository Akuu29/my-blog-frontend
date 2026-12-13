import { useState, useContext, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ThemeProvider } from "@emotion/react";
import { createTheme } from "@mui/material/styles";
import MDEditor, { commands } from "@uiw/react-md-editor";
import rehypeSanitize from "rehype-sanitize";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import PublishIcon from "@mui/icons-material/Publish";

import handleError from "../../utils/handle-error";
import Result from "../../utils/result";
import { articleApi, myArticleApi } from "../../services/article-api";
import { categoryApi } from "../../services/category-api";
import { tagApi } from "../../services/tag-api";
import { imageApi } from "../../services/image-api";
import { ErrorSnackbarContext } from "../../contexts/ErrorSnackbarContext";
import { UserStatusContext } from "../../contexts/UserStatusContext";
import ArticleField from "./ArticleField";
import ArticleTitleInput from "./ArticleTitleInput";
import ArticleCategorySelector from "./ArticleCategorySelector";
import ArticleTagSelector from "./ArticleTagSelector";
import ArticleImageUploader from "./ArticleImageUploader";
import type { ErrorSnackbarContextProps } from "../../types/error-snackbar-context";
import type { Article, ArticleStatus, ArticleTag, ArticleView, NewArticle, UpdateArticle } from "../../types/article";
import type { Category } from "../../types/category";
import type { Tag } from "../../types/tag";
import type { Image } from "../../types/image";
import type { PagedBody } from "../../types/paged-body";
import type { UserStatusContextProps } from "../../types/user-status-context";

const theme = createTheme({
  typography: {
    fontFamily: "monospace",
  },
});

function ArticleForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userStatus = useContext(UserStatusContext) as UserStatusContextProps;
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const openSnackbarRef = useRef(openSnackbar);
  useEffect(() => { openSnackbarRef.current = openSnackbar; }, [openSnackbar]);

  const [title, setTitle] = useState<string>("");
  const [categoryName, setCategoryName] = useState<string | undefined>(undefined);
  const [existingCategories, setExistingCategories] = useState<Array<Category>>([]);

  const articleCreatedRef = useRef<boolean>(false);
  useEffect(() => {
    (async () => {
      const result = await categoryApi.all({ userId: userStatus.currentUserId! });

      if (result.isOk()) {
        const body = result.unwrap();
        setExistingCategories(body.items);
      } else if (result.isErr()) {
        handleError(result.unwrap(), navigate, openSnackbarRef.current, "top", "center");
      }
    })();
  }, [userStatus.currentUserId, navigate]);

  const [existingTags, setExistingTags] = useState<Array<Tag>>([]);
  useEffect(() => {
    (async () => {
      const result = await tagApi.all({ userId: userStatus.currentUserId! });

      if (result.isOk()) {
        const body = result.unwrap();
        setExistingTags(body.items);
      } else if (result.isErr()) {
        handleError(result.unwrap(), navigate, openSnackbarRef.current, "top", "center");
      }
    })();
  }, [userStatus.currentUserId, navigate]);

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
        setCategoryName(article.category?.name);
        setSelectedTags(article.tags);

        const getImagesResult = await getImages(articleId);

        if (getImagesResult.isErr()) {
          return;
        }

        setUploadedImages(getImagesResult.unwrap() as Array<Image>);
      })();
    }
  }, [articleId, navigate]);

  const getCategoryId = async (): Promise<Result<string | null, null>> => {
    if (!categoryName) {
      return Result.ok(null);
    }

    const result = await categoryApi.all({ name: categoryName });

    if (result.isErr()) {
      handleError(result.unwrap(), navigate, openSnackbar, "top", "center");
      return Result.err(null);
    }

    const categories = (result.unwrap() as PagedBody<Category>).items as Array<Category>;

    if (categories.length === 0) {
      // If the category does not exist, create a new category and return the id of the new category.
      const result = await categoryApi.create({ name: categoryName });

      if (result.isErr()) {
        handleError(result.unwrap(), navigate, openSnackbar, "top", "center");
        return Result.err(null);
      }

      const category = result.unwrap() as Category;
      return Result.ok(category.id);
    }

    return Result.ok(categories[0].id);
  };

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
    queryClient.invalidateQueries({ queryKey: ["articles", "calendar"] });
  };

  const saveArticle = async (articleId: string, ArticleStatus: ArticleStatus) => {
    const getCategoryIdResult = await getCategoryId();
    if (getCategoryIdResult.isErr()) {
      return;
    }
    const categoryId = getCategoryIdResult.unwrap();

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
    <ThemeProvider theme={theme}>
      <Stack
        direction="row"
        sx={{
          padding: 2,
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 2
        }}>
        <ArticleField>
          <ArticleTitleInput title={title} setTitle={setTitle} />
        </ArticleField>
        <ArticleField>
          <ArticleCategorySelector existingCategories={existingCategories} categoryName={categoryName} setCategoryName={setCategoryName} />
        </ArticleField>
        <ArticleField>
          <ArticleTagSelector existingTags={existingTags} selectedTags={selectedTags} setSelectedTags={setSelectedTags} />
        </ArticleField>
        <ArticleField>
          <ArticleImageUploader articleId={articleId} uploadedImages={uploadedImages} setUploadedImages={setUploadedImages} onImageUpload={handleImageUpload} onDeleteImage={handleDeleteImage} />
        </ArticleField>
        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
          <Button
            variant="outlined"
            endIcon={<PublishIcon />}
            sx={{
              fontFamily: "monospace",
            }}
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
        }}
      />
    </ThemeProvider>
  );
}

export default ArticleForm;
