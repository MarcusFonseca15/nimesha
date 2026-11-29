/*
isAABBColision(boundsA, boundsB){
    const AisRight = boundsA.x > boundsB.x + boundsB.width;
    const AisLeft = boundsA.x + boundsA.width < boundsB.x;
    const AisAbove = boundsA.y + boundsA.height < boundsB.y;
    const AisBelow = boundsA.y > boundsB.y + boundsB.height;

    return !(AisRight || AisLeft || AisAbove || AisBelow);
};

//para impedir que player atravesse paredes
//adicionar no player para testar a localizaçao prevista do heroi, ja que ja conhecemos
//a localizaçao e tamanho do player, ao inves de verificar de cada bloco do mapa
//isso significa que testaremos apenas 4 pontos do player, que é o suficiente para detectar colisao com blocos solidos

if(keys.get('ArrowRight')){
    if (!detectMapColision(this.getBoundingBox(this.x + movement, this.y))){
        this.x += movement;
    }
}
//adicionar temporariamente caixas vermelhas para debug de colisao dos blocos solidos analisados e colisões testadas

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