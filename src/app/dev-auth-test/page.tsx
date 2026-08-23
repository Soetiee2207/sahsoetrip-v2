import { requireCurrentCouple } from '@/lib/authorization';

export default async function DevAuthTestPage() {
  const { user, couple } = await requireCurrentCouple();

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Authentication Test Successful</h1>
      
      <div className="p-4 bg-slate-100 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold mb-2">Authenticated User</h2>
        <p><strong>ID:</strong> {user.id}</p>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
      </div>

      <div className="p-4 bg-emerald-50 rounded-lg shadow-sm border border-emerald-200">
        <h2 className="text-xl font-semibold text-emerald-900 mb-2">Resolved Couple Boundary</h2>
        <p><strong>ID:</strong> {couple.id}</p>
        <p><strong>Display Name:</strong> {couple.displayName}</p>
      </div>

      <p className="text-sm text-slate-500">
        This page proves that the database session was securely resolved into a verified Couple boundary.
      </p>
    </div>
  );
}
