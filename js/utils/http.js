async function get(url, ...pathVariables) {
    const params = new URLSearchParams()

    pathVariables.forEach(pathVariable => {
        if (pathVariable.value !== undefined) {
            params.append(pathVariable.name, pathVariable.value)
        }
    })

    const queryString = params.toString()
    const finalUrl = queryString ? `${url}?${queryString}` : url

    const response = await fetch(finalUrl, {
        method: "GET",
        cache: "no-store"
    })

    return response.json()
}
