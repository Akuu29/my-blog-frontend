import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Pagination from "@mui/material/Pagination";
import CircularProgress from "@mui/material/CircularProgress";

import PageHeaderBand from "../../../components/layout/PageHeaderBand";
import ArticleList from "../components/ArticleList";
import { userApi } from "../../../services/user-api";
import { useMyArticles } from "../../../hooks/useMyArticles";
import { ARTICLES_PER_PAGE } from "../../../config/constants";
import { PAGE_PADDING_X } from "../../../theme/layout";
import { formatArticleCount } from "../../../utils/format-article-count";

// Placeholder until U5: tag IDs will come from the URL filter state (the sidebar tag widget is removed).
// Kept as a constant so useMyArticles gets a stable reference across renders.
const NO_TAG_IDS: Array<string> = [];

function ArticlesByUser() {
  const navigate = useNavigate();
  const { userId: userIdFromParams } = useParams();
  const location = useLocation();
  const userNameFromState = (location.state as { userName?: string } | null)?.userName;

  const userId = userIdFromParams ?? "";
  const [userName, setUserName] = useState<string | undefined>(userNameFromState);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const { data, isPending, isError } = useMyArticles(userId, "published", NO_TAG_IDS, page);
  const totalPages = Math.ceil((data?.total ?? 0) / ARTICLES_PER_PAGE);

  useEffect(() => {
    if (!userName && userId) {
      userApi.find(userId).then(result => {
        if (result.isOk()) setUserName(result.unwrap().name);
      });
    }
  }, [userId, userName]);

  useEffect(() => {
    if (!userId) {
      if (window.history.length > 1) navigate(-1);
      else navigate("/");
    }
  }, [userId, navigate]);

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setSearchParams({ page: String(value) });
    window.scrollTo(0, 0);
  };

  return (
    <>
      <PageHeaderBand
        title={userName}
        subtitle={data ? formatArticleCount(data.total) : undefined}
      />

      <Stack spacing={3} sx={{ px: PAGE_PADDING_X, py: { xs: 3, md: 4 } }}>
        {isPending && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        )}
        {isError && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <Typography color="error">記事の取得に失敗しました。</Typography>
          </Box>
        )}
        {data && <ArticleList articles={data.items} userId={userId} />}

        {totalPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Pagination count={totalPages} page={page} onChange={handlePageChange} color="primary" />
          </Box>
        )}
      </Stack>
    </>
  );
}

export default ArticlesByUser;
