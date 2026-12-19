import { useEffect, useContext, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Pagination from "@mui/material/Pagination";
import CircularProgress from "@mui/material/CircularProgress";
import AddIcon from "@mui/icons-material/Add";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

import PageHeaderBand from "../components/layout/PageHeaderBand";
import ArticleFilterBar from "./Articles/components/ArticleFilter/ArticleFilterBar";
import ArticleListWithStatus from "./Articles/components/ArticleListWithStatus";
import ManageLabelsDialog from "./Articles/components/ManageLabels/ManageLabelsDialog";
import { useArticleFilters } from "../hooks/useArticleFilters";
import { useMyArticles } from "../hooks/useMyArticles";
import { UserStatusContext } from "../contexts/UserStatusContext";
import { ARTICLES_PER_PAGE } from "../config/constants";
import { PAGE_PADDING_X } from "../theme/layout";
import { formatArticleCount } from "../utils/format-article-count";
import type { ArticleFilters } from "../types/article";
import type { Label, LabelKind } from "../services/label-api";
import type { UserStatusContextProps } from "../types/user-status-context";

const VALID_TABS: MyArticlesTab[] = ["published", "private"];

// Constant so that useMyArticles gets a stable reference across renders
const NO_FILTERS: ArticleFilters = { tagIds: [] };

type MyArticlesTab = "published" | "private";

function MyArticles() {
  const navigate = useNavigate();
  const userStatus = useContext(UserStatusContext) as UserStatusContextProps;

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") ?? "published";
  const currentTab: MyArticlesTab = VALID_TABS.includes(rawTab as MyArticlesTab) ? rawTab as MyArticlesTab : "published";
  const { filters, hasFilters, page, updateFilters, clearFilters, setPage } = useArticleFilters();

  const userId = userStatus.currentUserId ?? "";
  const { data, isPending, isError } = useMyArticles(
    currentTab,
    filters,
    page,
    !!userId,
  );
  // The header band always shows the unfiltered count
  const { data: unfilteredData } = useMyArticles(currentTab, NO_FILTERS, 1, hasFilters && !!userId);
  const headerTotal = hasFilters ? unfilteredData?.total : data?.total;

  const totalPages = Math.ceil((data?.total ?? 0) / ARTICLES_PER_PAGE);

  const handleTabChange = (_: React.SyntheticEvent, newValue: MyArticlesTab) => {
    // Filters are not carried over to the other tab
    setSearchParams({ tab: newValue, page: "1" });
    window.scrollTo(0, 0);
  };

  const [isManageOpen, setIsManageOpen] = useState(false);

  // A deleted category or tag can no longer filter the list
  const handleLabelDeleted = (kind: LabelKind, { id }: Label) => {
    if (kind === "category" && filters.categoryId === id) updateFilters({ categoryId: undefined });
    if (kind === "tag" && filters.tagIds.includes(id)) updateFilters({ tagIds: filters.tagIds.filter((tagId) => tagId !== id) });
  };

  const handleAddTag = (tagId: string) => {
    updateFilters({ tagIds: [...filters.tagIds, tagId] });
    // The card may be far down the page; show the updated filters and the top of the list
    window.scrollTo(0, 0);
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (!userId) {
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate("/");
      }
    }
  }, [userId, navigate]);

  if (userStatus.isInitializing || !userStatus.isLoggedIn || !userStatus.currentUserId) {
    return null;
  }

  return (
    <>
      <PageHeaderBand
        title="My Articles"
        subtitle={headerTotal !== undefined ? formatArticleCount(headerTotal) : undefined}
        actions={
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<AddIcon />}
            onClick={() => navigate("/editor")}
            sx={{ borderRadius: 0, bgcolor: "background.paper" }}
          >
            New Article
          </Button>
        }
      />

      <Stack spacing={3} sx={{ px: PAGE_PADDING_X, py: { xs: 2, md: 3 } }}>
        {/* Status tabs */}
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            aria-label="article status tabs"
            textColor="inherit"
            TabIndicatorProps={{ sx: { bgcolor: "text.primary" } }}
          >
            <Tab label="Published" value="published" />
            <Tab label="Private" value="private" />
          </Tabs>
        </Box>

        <ArticleFilterBar
          userId={userId}
          filters={filters}
          hasFilters={hasFilters}
          total={data?.total}
          onChange={updateFilters}
          onClear={clearFilters}
          categoryActions={
            <Button
              variant="text"
              color="inherit"
              size="small"
              startIcon={<SettingsOutlinedIcon fontSize="small" />}
              onClick={() => setIsManageOpen(true)}
              aria-haspopup="dialog"
              sx={{ height: 32, borderRadius: 0, textTransform: "none", color: "text.secondary" }}
            >
              Manage
            </Button>
          }
        />
        <ManageLabelsDialog
          userId={userId}
          open={isManageOpen}
          onClose={() => setIsManageOpen(false)}
          onDeleted={handleLabelDeleted}
        />

        {/* Article list */}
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
        {data && (
          <ArticleListWithStatus
            articles={data.items}
            sort={filters.sort}
            tagFilter={{ selectedIds: filters.tagIds, onAdd: handleAddTag }}
          />
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        )}
      </Stack>
    </>
  );
}

export default MyArticles;
