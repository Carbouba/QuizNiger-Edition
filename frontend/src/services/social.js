import api from './axios.js';

export async function listTeams(scope = 'world') {
    const {data} = await api.get('teams/', {params: {scope}});
    return data.results || data;
}

export async function createTeam(payload) {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') formData.append(key, value);
    });
    const {data} = await api.post('teams/', formData, {
        headers: {'Content-Type': 'multipart/form-data'},
    });
    return data;
}

export async function getTeam(teamId) {
    const {data} = await api.get(`teams/${teamId}/`);
    return data;
}

export async function updateTeam(teamSlug, payload) {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') formData.append(key, value);
    });
    const {data} = await api.patch(`teams/${teamSlug}/`, formData, {
        headers: {'Content-Type': 'multipart/form-data'},
    });
    return data;
}

export async function listTeamJoinRequests(teamSlug) {
    const {data} = await api.get(`teams/${teamSlug}/requests/`);
    return data.results || data;
}

export async function requestTeamJoin(teamId) {
    const {data} = await api.post(`teams/${teamId}/join/`);
    return data;
}

export async function listTeamMessages(teamSlug, page = 1) {
    const {data} = await api.get(`teams/${teamSlug}/messages/`, {params: {page}});
    return data;
}

export async function sendTeamMessage(teamSlug, content) {
    const {data} = await api.post(`teams/${teamSlug}/messages/`, {content});
    return data;
}

export async function leaveTeam() {
    const {data} = await api.post('teams/leave/');
    return data;
}

export async function decideTeamMembership(membershipId, decision) {
    const {data} = await api.post(`teams/memberships/${membershipId}/decision/`, {decision});
    return data;
}

export async function listFriends() {
    const [friendsResponse, requestsResponse] = await Promise.all([
        api.get('friends/'),
        api.get('friends/requests/'),
    ]);
    return {
        friends: friendsResponse.data.results || friendsResponse.data,
        requests: requestsResponse.data.results || requestsResponse.data,
    };
}

export async function requestFriend(username) {
    const {data} = await api.post('friends/requests/create/', {username});
    return data;
}

export async function cancelFriendRequest(friendshipId) {
    const {data} = await api.delete(`friends/requests/${friendshipId}/cancel/`);
    return data;
}

export async function decideFriendRequest(friendshipId, decision) {
    const {data} = await api.post(`friends/requests/${friendshipId}/decision/`, {decision});
    return data;
}

export async function listNotifications() {
    const {data} = await api.get('notifications/');
    return data.results || data;
}

export async function markNotificationRead(notificationId) {
    const {data} = await api.post(`notifications/${notificationId}/read/`);
    return data;
}

export async function listReviews() {
    const {data} = await api.get('reviews/');
    return data.results || data;
}

export async function createReview(payload) {
    const {data} = await api.post('reviews/', payload);
    return data;
}

export async function listLeaderboard(scope = 'world') {
    const {data} = await api.get('leaderboard/', {params: {scope}});
    return data.results || data;
}

export async function getOwnProfile() {
    const {data} = await api.get('profile/me/');
    return data;
}

export async function updateOwnProfile(payload) {
    const config = typeof FormData !== 'undefined' && payload instanceof FormData
        ? {headers: {'Content-Type': 'multipart/form-data'}}
        : {};
    const {data} = await api.patch('profile/me/', payload, config);
    return data;
}

export async function listGameHistory() {
    const {data} = await api.get('games/history/');
    return data.results || data;
}

export async function resetAccountProgress() {
    const {data} = await api.post('me/reset/');
    return data;
}

export async function deleteAccount() {
    const {data} = await api.post('me/delete/');
    return data;
}

export async function uploadOwnProfilePicture(file) {
    const formData = new FormData();
    formData.append('profile_picture', file);
    const { data } = await api.patch('profile/me/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
}
