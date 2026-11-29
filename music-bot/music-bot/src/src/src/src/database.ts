const users = new Set<number>();

export function addUser(id: number) {
  users.add(id);
}

export function getUsersCount() {
  return users.size;
}
