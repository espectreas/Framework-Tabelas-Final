let tabela = document.getElementsByTagName("tabela");

for (let i = 0; i < tabela.length; i++) { //pra cada tabela

    let tab = tabela[i];
    let linhas = parseInt(tab.getAttribute("linha"));
    let colunas = parseInt(tab.getAttribute("coluna"));
    let possivel = true;

    if (!linhas || !colunas)
    {
        possivel = false;
        console.error("Precisa de atributos linha e coluna")
    }

    let novaTabela = document.createElement("table");

    // pegar apenas expands dessa tabela
    let colspanAttr = tab.getElementsByTagName("expand");
    let dadosTag = tab.getElementsByTagName("dados")[0];
    let dados = [];
    let matriz = [];
    for (let w = 0; w < colspanAttr.length; w++) { //pra cada expand
        matriz.push([
            parseInt(colspanAttr[w].getAttribute("linha")),
            parseInt(colspanAttr[w].getAttribute("coluna")),
            parseInt(colspanAttr[w].getAttribute("tamanho")),
            colspanAttr[w].getAttribute("tipo")
        ]);
        if (colspanAttr[w].getAttribute("tipo") === "linha" && parseInt(colspanAttr[w].getAttribute("linha")) + parseInt(colspanAttr[w].getAttribute("tamanho")) > linhas) {
            possivel = false;
            console.error("Rowspan supera o tamanho da tabela");
        }
        if (colspanAttr[w].getAttribute("tipo") === "coluna" && parseInt(colspanAttr[w].getAttribute("coluna")) + parseInt(colspanAttr[w].getAttribute("tamanho")) > colunas) {
            possivel = false;
            console.error("Colspan supera o tamanho da tabela");
        }
        // console log é só registro normal
        // console warn é mais bonito

        // se a expansão + a posição da célula passar a quantidade naquela direção, dá erro
        // 5 x 5, se na posição 2 e expand de 4, 6 > 5
    }

    if(dadosTag)
    {
        let texto = dadosTag.textContent.trim();
        let linhaDados = texto.split("\n");

        for(let linha of linhaDados)
        {
            let colunas = linha.split("|"); // split no |
            dados.push(colunas.map(c => c.trim())); // trim em cada coluna
        }

        if(dados.length > linhas){ //mais linha de dado do que a tabela tem
            possivel = false;
            console.error("Muita linha de dado pra pouca tabela")
        }
        for(let i = 0; i < dados.length; i++) //pra cada linha de dados
        {
            if (dados[i].length > colunas){
                possivel = false;
                console.error("Muito dado na linha pra pouca tabela")
            }
        }


    }

    if (!possivel) {
        console.error("Tabela inválida")
    }
    else {

        // borda
        let bordaAttr = tab.getAttribute("borda");
        let vetBorda = bordaAttr.split(" ");
        let arredondamento = tab.getAttribute("arredondamento");

        novaTabela.style.setProperty("--arredondamento", arredondamento);
        novaTabela.style.setProperty("--cor-borda", vetBorda[2]);
        novaTabela.style.setProperty("--tipo-borda", vetBorda[1]);
        novaTabela.style.setProperty("--tamanho-borda", vetBorda[0]);
        // end borda



        // criar a array de disponibilidade

        let arrayDisponibilidade = []
        // arraydisponibilidade[x][y]


        for (let x = 0; x < linhas; x++) { //criar a matriz de disponibilidade
            let tmp = []
            for (let y = 0; y < colunas; y++) {
                tmp.push(true)
            }
            arrayDisponibilidade.push(tmp)
        }



        for (let x = 0; x < linhas; x++) // PRA CADA LINHA
        {
            let tr = document.createElement("tr");

            for (let y = 0; y < colunas; y++) { // PRA CADA CÉLULA
                let td = null;



                if (arrayDisponibilidade[x][y]) //se a célula atual poder existir
                {
                    td = document.createElement("td");

                    if (dados[x] && dados [x][y]){
                        td.textContent = dados[x][y];
                    }

                    let span = 1;
                    let tipoExpand = null



                    //verificação de expand

                    for (let k = 0; k < matriz.length; k++) {
                        if (matriz[k][0] === x && matriz[k][1] === y) //se é dessa célula que estamos falando
                        {
                            if (arrayDisponibilidade[x][y]) {
                                span = matriz[k][2];
                                tipoExpand = matriz[k][3];
                            }
                        }
                    }

                    //aplicar expansão
                    //a partir de agora, X é o quão baixo e Y é o quão pro lado

                    if (span > 1 && tipoExpand !== null) {

                        if (tipoExpand === "coluna") {

                            for (let a = 1; a < span; a++) {
                                arrayDisponibilidade[x][y + a] = false
                            }

                            td.setAttribute("colspan", span)
                            y += span - 1
                        }

                        else if (tipoExpand === "linha") {
                            td.setAttribute("rowspan", span)
                            for (let a = 1; a < span; a++) {
                                arrayDisponibilidade[x + a][y] = false
                            }
                        }

                    }

                    tr.appendChild(td)
                }
            }
            novaTabela.appendChild(tr)

        }
    }


    if (possivel)
        tab.appendChild(novaTabela);

    /*
    Não é permitido criar tabela se o valor do colspan ou do rowspan não for compatível com a quantidade de linhas e colunas da tabela.
    Não é permitido criar quantidade de dados maior do que a quantidade de linhas e colunas da tabela.
    Não é permitido criar tabela se não forem informada as quantidades de linhas e de colunas.
    */
}
