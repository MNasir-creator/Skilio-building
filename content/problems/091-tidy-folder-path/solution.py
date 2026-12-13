def tidy_path(path):
    folders = []
    for part in path.split("/"):
        if part == "" or part == ".":
            continue
        if part == "..":
            if folders:
                folders.pop()
        else:
            folders.append(part)
    return "/" + "/".join(folders)
