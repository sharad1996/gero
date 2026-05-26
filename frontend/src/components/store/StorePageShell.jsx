import ShopFooter from './ShopFooter';

function StorePageShell({ children, user }) {
  const audience = user?.role === 'admin' ? 'admin' : 'user';

  return (
    <div className="store-page-shell">
      <div className="store-page-shell-inner">{children}</div>
      <ShopFooter audience={audience} />
    </div>
  );
}

export default StorePageShell;
