import { useEffect, useState } from "react";
import supabase from "../../../config/supabaseClient";
import TableList from "../../../components/data-table"; // 👈 Default import!
import type { ColumnDef } from "../../../interfaces/data-table"; // 👈 Import ColumnDef from where it lives
import type { User } from "../../../interfaces/user";
import Header from "../../../components/header";
import { Users } from "lucide-react";

export default function UsersIndex() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase
        .from("user_profiles")
        .select("*, roles(name)")
        .order("created_at", { ascending: false });

      if (data) setUsers(data);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  // Split admins vs regular users
  const admins = users.filter((u) => u.roles?.name === "admin");
  const regularUsers = users.filter((u) => u.roles?.name !== "admin");

  // ── Shared columns ────────────────────────────────────────────────
  const columns: ColumnDef<User>[] = [
    {
      key: "full_name",
      label: "Name",
      render: (_: any, u: any) => (
        <span className="font-medium text-white">
          {u.full_name || "No Name"}
        </span>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (_: any, u: any) => {
        const isAdmin = u.roles?.name === "admin";
        return (
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
              isAdmin
                ? "bg-[#FF007F]/10 text-[#FF007F] border-[#FF007F]/30"
                : "bg-gray-500/10 text-gray-400 border-gray-500/30"
            }`}
          >
            {u.roles?.name ?? "user"}
          </span>
        );
      },
    },
    {
      key: "created_at",
      label: "Joined",
      render: (date: any) => (
        <span className="text-gray-400">
          {new Date(date).toLocaleDateString()}
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 sm:p-8">
      <div className={`mb-6`}>
        <Header
          icon={<Users className={`h-8 w-8`} />}
          header="Users"
          description="View and manage registered clients and staff."
        />
      </div>

      {/* ── ADMINISTRATORS ─────────────────────────────────────────────── */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white">Administrators</h2>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#FF007F]/10 text-[#FF007F] border border-[#FF007F]/30">
              {admins.length}
            </span>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden border border-[#FF007F]/20 shadow-[0_0_30px_rgba(255,0,127,0.08)]">
          {/* 👈 Changed to TableList and removed old props */}
          <TableList
            data={admins}
            columns={columns}
            emptyTableMessage={
              loading ? "Loading..." : "No administrators yet."
            }
          />
        </div>
      </section>

      {/* ── REGULAR USERS ──────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white">Users</h2>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-gray-500/10 text-gray-400 border border-gray-500/30">
              {regularUsers.length}
            </span>
          </div>
        </div>

        {/* 👈 Changed to TableList and removed old props */}
        <TableList
          data={regularUsers}
          columns={columns}
          emptyTableMessage={loading ? "Loading..." : "No users yet."}
        />
      </section>
    </div>
  );
}
