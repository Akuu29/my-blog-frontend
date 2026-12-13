import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Pagination from "@mui/material/Pagination";
import CircularProgress from "@mui/material/CircularProgress";

import PageHeaderBand from "../../../components/layout/PageHeaderBand";
import ArticleFilterBar from "../components/ArticleFilter/ArticleFilterBar";
import ArticleList from "../components/ArticleList";
import { userApi } from "../../../services/user-api";
import { useArticleFilters } from "../../../hooks/useArticleFilters";
import { useUserArticles } from "../../../hooks/useUserArticles";
import { ARTICLES_PER_PAGE } from "../../../config/constants";
import { PAGE_PADDING_X } from "../../../theme/layout";
import { formatArticleCount } from "../../../utils/format-article-count";
import type { ArticleFilters } from "../../../types/article";

// Constant so that useUserArticles gets a stable reference across renders
const NO_FILTERS: ArticleFilters = { tagIds: [] };

function ArticlesByUser() {
  const navigate = useNavigate();
  const { userId: userIdFromParams } = useParams();
  const location = useLocation();
  const userNameFromState = (location.state as { userName?: string } | null)?.userName;

  const userId = userIdFromParams ?? "";
  const [userName, setUserName] = useState<string | undefined>(userNameFromState);

  const { filters, hasFilters, page, updateFilters, clearFilters, setPage } = useArticleFilters();

  const { data, isPending, isError } = useUserArticles(userId, filters, page);
  // The header band always shows the unfiltered count
  const { data: unfilteredData } = useUserArticles(userId, NO_FILTERS, 1, hasFilters);
  const headerTotal = hasFilters ? unfilteredData?.total : data?.total;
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

  const handleAddTag = (tagId: string) => {
    updateFilters({ tagIds: [...filters.tagIds, tagId] });
    // The card may be far down the page; show the updated filters and the top of the list
    window.scrollTo(0, 0);
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <PageHeaderBand
        title={userName}
        subtitle={headerTotal !== undefined ? formatArticleCount(headerTotal) : undefined}
      />

      <Stack spacing={3} sx={{ px: PAGE_PADDING_X, py: { xs: 3, md: 4 } }}>
        <ArticleFilterBar
          userId={userId}
          filters={filters}
          hasFilters={hasFilters}
          total={data?.total}
          onChange={updateFilters}
          onClear={clearFilters}
        />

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
        {data && data.items.length > 0 && (
          <ArticleList
            articles={data.items}
            userId={userId}
            sort={filters.sort}
            tagFilter={{ selectedIds: filters.tagIds, onAdd: handleAddTag }}
          />
        )}
        {data && data.items.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography color="text.secondary">No articles found.</Typography>
          </Box>
        )}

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
