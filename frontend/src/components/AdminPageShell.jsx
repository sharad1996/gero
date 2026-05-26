import ShopFooter from './store/ShopFooter';

function AdminPageShell({ children }) {
  return (
    <div className="store-page-shell">
      <div className="store-page-shell-inner">{children}</div>
      <ShopFooter audience="admin" />
    </div>
  );
}

export default AdminPageShell;
