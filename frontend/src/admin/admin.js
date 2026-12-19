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

export async function getAdminCategories(params = {}) {
    const { data } = await api.get("admin/categories/", { params });
    return data;
}

export async function createAdminCategory(payload) {
    const { data } = await api.post("admin/categories/", payload);
    return data;
}

export async function updateAdminCategory(id, payload) {
    const { data } = await api.patch(`admin/categories/${id}/`, payload);
    return data;
}

export async function getAdminQuestions(params = {}) {
    const { data } = await api.get("admin/questions/", { params });
    return data;
}

export async function createAdminQuestion(payload) {
    const { data } = await api.post("admin/questions/", payload);
    return data;
}

export async function updateAdminQuestion(id, payload) {
    const { data } = await api.patch(`admin/questions/${id}/`, payload);
    return data;
}

export async function getAdminGames(params = {}) {
    const { data } = await api.get("admin/games/", { params });
    return data;
}

export async function getAdminGame(id) {
    const { data } = await api.get(`admin/games/${id}/`);
    return data;
}

export async function getAdminProgress(params = {}) {
    const { data } = await api.get("admin/progress/", { params });
    return data;
}

export async function getAdminRoles() {
    const { data } = await api.get("admin/roles/");
    return data;
}

export async function updateAdminRole(id, changes) {
    const { data } = await api.patch(`admin/roles/${id}/`, changes);
    return data;
}

export async function getAdminGameSettings() {
    const { data } = await api.get("admin/settings/");
    return data;
}
