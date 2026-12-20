import { useState, useContext } from 'react';
import { useNavigate, useLocation, useSearchParams, Link as RouterLink } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';
import { match } from 'ts-pattern';

import HeaderSearchBar from './header/HeaderSearchBar';
import HeaderMobileMenu from './header/HeaderMobileMenu';
import { NAV_ITEMS, isNavItemActive } from './header/nav-items';
import { tokenApi } from '../../services/token-api';
import handleError from '../../utils/handle-error';
import { UserStatusContext } from '../../contexts/UserStatusContext';
import { ErrorSnackbarContext } from '../../contexts/ErrorSnackbarContext';
import type { UserStatusContextProps } from "../../types/user-status-context";
import type { ErrorSnackbarContextProps } from '../../types/error-snackbar-context';

const HEADER_HEIGHT = 52;

const USER_MENU_ITEMS = ['Settings', 'Logout'] as const;

type UserMenuItem = typeof USER_MENU_ITEMS[number];

const navButtonSx = {
  minWidth: 0,
  px: 1,
  whiteSpace: 'nowrap',
  fontSize: '0.8125rem',
  fontWeight: 400,
  letterSpacing: '.08em',
  color: 'text.primary',
  borderRadius: 0,
  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline', textUnderlineOffset: '6px' },
};

const activeNavButtonSx = {
  textDecoration: 'underline',
  textUnderlineOffset: '6px',
  textDecorationThickness: '2px',
};

function Header() {
  const { isLoggedIn, currentUserName, updateIsLoggedIn } = useContext(UserStatusContext) as UserStatusContextProps;
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // The search bar stays open only on the page where it was opened, so it closes on navigation
  const [searchOpenedAt, setSearchOpenedAt] = useState<string | null>(null);
  const isSearchOpen = searchOpenedAt === pathname;

  const navItems = NAV_ITEMS.filter((item) => isLoggedIn || !item.requiresLogin);

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleSignIn = () => {
    navigate('/signin');
  };

  const handleToggleSearch = () => {
    setSearchOpenedAt(isSearchOpen ? null : pathname);
  };

  const logout = async () => {
    const result = await tokenApi.resetRefreshToken();
    if (result.isOk()) {
      navigator.serviceWorker.controller?.postMessage({
        type: "RESET_ACCESS_TOKEN",
      });

      updateIsLoggedIn(false);

      navigate("/");
    } else if (result.isErr()) {
      handleError(result.unwrap(), navigate, openSnackbar, "top", "center");
    }
  };

  const onClickMenuItem = (item: UserMenuItem) => {
    match(item)
      .with('Settings', () => {
        navigate('/settings');
      })
      .with('Logout', () => {
        logout();
      })
      .exhaustive();

    handleCloseUserMenu();
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      color="inherit"
      sx={{ bgcolor: 'background.band', borderBottom: 1, borderColor: 'divider' }}
    >
      <Box
        sx={{
          display: 'grid',
          // Equal side columns keep the logo centered regardless of the nav width
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          height: HEADER_HEIGHT,
          px: { xs: 1, md: 4 },
        }}
      >
        {/* Left: nav (md+) / hamburger (xs-sm) */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <IconButton
            aria-label="Open menu"
            onClick={() => setIsMobileMenuOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}>
            {navItems.map((item) => (
              <Button
                key={item.to}
                component={RouterLink}
                to={item.to}
                disableRipple
                aria-current={isNavItemActive(item, pathname) ? 'page' : undefined}
                sx={{ ...navButtonSx, ...(isNavItemActive(item, pathname) && activeNavButtonSx) }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </Box>

        {/* Center: logo */}
        <Link component={RouterLink} to="/" color="inherit" underline="none">
          <Typography
            component="div"
            noWrap
            sx={{ fontSize: { xs: '1.125rem', md: '1.25rem' }, fontWeight: 700, letterSpacing: { xs: '.08rem', md: '.15rem' } }}
          >
            SpaceShelf
          </Typography>
        </Link>

        {/* Right: search + account */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: { xs: 0.5, md: 2 } }}>
          <Button
            disableRipple
            onClick={handleToggleSearch}
            aria-expanded={isSearchOpen}
            sx={{ ...navButtonSx, display: { xs: 'none', md: 'inline-flex' } }}
          >
            Search
          </Button>
          <IconButton
            aria-label="Search"
            aria-expanded={isSearchOpen}
            onClick={handleToggleSearch}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <SearchIcon />
          </IconButton>

          {isLoggedIn ? (
            <>
              <Tooltip title="Open settings">
                <IconButton onClick={handleOpenUserMenu} sx={{ p: 0.5 }}>
                  <Avatar alt={currentUserName || "User"} sx={{ width: 32, height: 32, fontSize: '0.875rem' }}>
                    {currentUserName?.charAt(0).toUpperCase() || "U"}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                id="menu-appbar"
                anchorEl={anchorElUser}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                keepMounted
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
              >
                {USER_MENU_ITEMS.map((item) => (
                  <MenuItem key={item} onClick={() => onClickMenuItem(item)}>
                    <Typography textAlign="center">{item}</Typography>
                  </MenuItem>
                ))}
              </Menu>
            </>
          ) : (
            <Button disableRipple onClick={handleSignIn} sx={{ ...navButtonSx, fontWeight: 700 }}>
              Sign In
            </Button>
          )}
        </Box>
      </Box>

      {isSearchOpen && (
        <HeaderSearchBar
          initialQuery={pathname === '/search' ? searchParams.get('q') ?? '' : ''}
          onClose={() => setSearchOpenedAt(null)}
        />
      )}

      <HeaderMobileMenu
        open={isMobileMenuOpen}
        isLoggedIn={isLoggedIn}
        onClose={() => setIsMobileMenuOpen(false)}
        onSignIn={handleSignIn}
        onSettings={() => navigate('/settings')}
        onLogout={logout}
      />
    </AppBar>
  );
}

export default Header;
