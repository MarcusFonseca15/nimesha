/*
//para detectar objetos que são interativos
isObjectColision(boundingBox){
    for(const levelObject of currentLevel.objects){
        const tile = currentLevel.tiles[levelObject.id];

        const levelObjectBoundingBox = {
            x: levelObject.x,
            y: levelObject.y,
            width: tile.width,
            height: tile.height
        };
        if (this.isAABBColision(levelObjectBoundingBox, boundingBox)){
            if(!title.pass){
                return levelObject;
            }
        }
    }
    return false;
}
//e reduzir a caixa delimitadora em 40% para os objetos interativos

*/