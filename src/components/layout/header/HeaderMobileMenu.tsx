import { Link as RouterLink, useLocation } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';

import { NAV_ITEMS, isNavItemActive } from './nav-items';

type HeaderMobileMenuProps = {
  open: boolean;
  isLoggedIn: boolean;
  onClose: () => void;
  onSignIn: () => void;
  onSettings: () => void;
  onLogout: () => void;
};

const itemTextProps = {
  primaryTypographyProps: {
    fontSize: '0.8125rem',
    letterSpacing: '.08em',
    textTransform: 'uppercase' as const,
  },
};

function HeaderMobileMenu({ open, isLoggedIn, onClose, onSignIn, onSettings, onLogout }: HeaderMobileMenuProps) {
  const { pathname } = useLocation();
  const navItems = NAV_ITEMS.filter((item) => isLoggedIn || !item.requiresLogin);

  // Run the action after closing so the drawer does not stay open on navigation
  const withClose = (action: () => void) => () => {
    onClose();
    action();
  };

  return (
    <Drawer anchor="left" open={open} onClose={onClose}>
      <List sx={{ width: 240, pt: 2 }} component="nav" aria-label="Main menu">
        {navItems.map((item) => (
          <ListItemButton
            key={item.to}
            component={RouterLink}
            to={item.to}
            selected={isNavItemActive(item, pathname)}
            onClick={onClose}
          >
            <ListItemText primary={item.label} {...itemTextProps} />
          </ListItemButton>
        ))}
        <Divider sx={{ my: 1 }} />
        {isLoggedIn ? (
          <>
            <ListItemButton onClick={withClose(onSettings)}>
              <ListItemText primary="Settings" {...itemTextProps} />
            </ListItemButton>
            <ListItemButton onClick={withClose(onLogout)}>
              <ListItemText primary="Logout" {...itemTextProps} />
            </ListItemButton>
          </>
        ) : (
          <ListItemButton onClick={withClose(onSignIn)}>
            <ListItemText primary="Sign In" {...itemTextProps} />
          </ListItemButton>
        )}
      </List>
    </Drawer>
  );
}

export default HeaderMobileMenu;
