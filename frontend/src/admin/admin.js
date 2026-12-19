import api from "../services/axios.js";

export async function getAdminDashboard() {
    const { data } = await api.get("admin/dashboard/");
    return data;
}

export async function getAdminPlayers(params = {}) {
    const { data } = await api.get("admin/players/", { params });
    return data;
}

export async function getAdminPlayer(id) {
    const { data } = await api.get(`admin/players/${id}/`);
    return data;
}

export async function updateAdminPlayer(id, changes) {
    const { data } = await api.patch(`admin/players/${id}/`, changes);
    return data;
}
