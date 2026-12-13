import { useSearchParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";

import PageLayout from "../../../components/layout/PageLayout";
import ArticleList from "../components/ArticleList";
import { useArticles } from "../../../hooks/useArticles";
import { ARTICLES_PER_PAGE } from "../../../config/constants";

function Articles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const { data, isPending, isError } = useArticles({ status: "published" }, page);

  const totalPages = Math.ceil((data?.total ?? 0) / ARTICLES_PER_PAGE);

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setSearchParams({ page: String(value) });
    window.scrollTo(0, 0);
  };

  return (
    <PageLayout>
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
        <>
          <ArticleList articles={data.items} />
          {totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </>
      )}
    </PageLayout>
  );
}

export default Articles;
