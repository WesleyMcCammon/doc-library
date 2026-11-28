import { Routes } from '@angular/router';
import { Home } from './pages/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Folio — Document Library' },
  { path: 'catalog', loadComponent: () => import('./pages/catalog').then(m => m.Catalog), title: 'Browse documents · Folio' },
  { path: 'category/:slug', loadComponent: () => import('./pages/catalog').then(m => m.Catalog), title: 'Category · Folio' },
  { path: 'document/:id', loadComponent: () => import('./pages/document-detail').then(m => m.DocumentDetail), title: 'Document · Folio' },
  { path: 'videos', loadComponent: () => import('./pages/videos').then(m => m.Videos), title: 'Videos · Folio' },
  { path: 'videos/:id', loadComponent: () => import('./pages/video-detail').then(m => m.VideoDetail), title: 'Video · Folio' },
  { path: 'cart', loadComponent: () => import('./pages/cart').then(m => m.Cart), title: 'Cart · Folio' },
  { path: 'checkout', loadComponent: () => import('./pages/checkout').then(m => m.Checkout), title: 'Checkout · Folio' },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin-shell').then(m => m.AdminShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./admin/admin-shell').then(m => m.AdminDashboard), title: 'Admin · Dashboard' },
      { path: 'documents', loadComponent: () => import('./admin/admin-documents').then(m => m.AdminDocuments), title: 'Admin · Documents' },
      { path: 'documents/new', loadComponent: () => import('./admin/admin-document-form').then(m => m.AdminDocumentForm), title: 'Admin · New document' },
      { path: 'documents/:id', loadComponent: () => import('./admin/admin-document-form').then(m => m.AdminDocumentForm), title: 'Admin · Edit document' },
      { path: 'categories', loadComponent: () => import('./admin/admin-categories').then(m => m.AdminCategories), title: 'Admin · Categories' },
      { path: 'videos', loadComponent: () => import('./admin/admin-videos').then(m => m.AdminVideos), title: 'Admin · Videos' },
      { path: 'promotions', loadComponent: () => import('./admin/admin-promotions').then(m => m.AdminPromotions), title: 'Admin · Promotions' },
    ],
  },
  { path: '**', loadComponent: () => import('./pages/not-found').then(m => m.NotFound), title: 'Not found · Folio' },
];
