import api from "../services/axios.js";

export async function getAdminDashboard() {
    const { data } = await api.get("admin/dashboard/");
    return data;
}
