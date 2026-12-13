import { Route, Routes } from 'react-router'
import { AuthGate } from './auth/AuthGate'
import { AppLayout } from './layout/AppLayout'
import { EditRecipePage } from './pages/EditRecipePage'
import { NewRecipePage } from './pages/NewRecipePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlannerPage } from './pages/PlannerPage'
import { PrepStockPage } from './pages/PrepStockPage'
import { RecipePage } from './pages/RecipePage'
import { RecipesPage } from './pages/RecipesPage'
import { SettingsPage } from './pages/SettingsPage'
import { ShoppingPage } from './pages/ShoppingPage'

function App() {
  return (
    <AuthGate>
      <Routes>
        {/* Layout route: no path, it only wraps its children via <Outlet />. */}
        <Route element={<AppLayout />}>
          <Route index element={<PlannerPage />} />
          <Route path="recipes" element={<RecipesPage />} />
          <Route path="recipes/new" element={<NewRecipePage />} />
          {/* :id is a URL parameter; RecipePage reads it with useParams. */}
          <Route path="recipes/:id" element={<RecipePage />} />
          <Route path="recipes/:id/edit" element={<EditRecipePage />} />
          <Route path="stock" element={<PrepStockPage />} />
          <Route path="shopping" element={<ShoppingPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthGate>
  )
}

export default App
