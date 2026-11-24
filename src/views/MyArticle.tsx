import { useContext } from "react";
import Stack from "@mui/material/Stack";

import ArticleDescription from "./Articles/components/ArticleDescription";
import CalendarWidget from "../components/layout/side-bar-widget/CalendarWidget/CalendarWidget";
import CategoryWidget from "../components/layout/side-bar-widget/CategoryWidget/CategoryWidget";
import { UserStatusContext } from "../contexts/UserStatusContext";
import type { UserStatusContextProps } from "../types/user-status-context";

// The signed-in user's own article in any status (opened from My Articles)
function MyArticle() {
  const userStatus = useContext(UserStatusContext) as UserStatusContextProps;
  const userId = userStatus.currentUserId;

  const left = (
    <Stack spacing={1}>
      {userId && <CalendarWidget userId={userId} />}
    </Stack>
  );

  const right = (
    <Stack spacing={1}>
      {userId && <CategoryWidget userId={userId} />}
    </Stack>
  );

  return (
    <ArticleDescription leftSideBar={left} rightSideBar={right} scope="own" />
  );
}

export default MyArticle;
