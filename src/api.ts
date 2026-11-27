// Dag 7, del 2: Skriv egna async-funktioner. Gör testerna gröna på tests.html.
// Alla funktioner ska vara async och använda await. Använd INTE .then().
import { hamtaMenyFranServer, hamtaRattFranServer } from './fordrojning'
import type { Ratt, Tillstand } from './typer'

// 1. Hämta hela menyn (använd hamtaMenyFranServer med 10 ms). Returnerar menyn.
export async function hamtaMeny(): Promise<Ratt[]> {
    // TODO
    const menu = await hamtaMenyFranServer(10)
    return menu
}

// 2. Hämta namnet på en rätt (hamtaRattFranServer(id, 10)). Okänt id: låt felet följa med (fånga det inte).
export async function hamtaRattNamn(id: number): Promise<string> {
    // TODO
    const itemName = (await hamtaRattFranServer(id, 10)).namn
    return itemName
}

// 3. Som 2, men om något går fel returnerar funktionen null istället för att kasta fel (try/catch).
export async function hamtaRattEllerNull(id: number): Promise<Ratt | null> {
    // TODO
    try {
        const item = await hamtaRattFranServer(id, 10)
        return item
    } catch {
        return null
    }
}

// 4. Hämta två rätter EFTER varandra (await, sedan await). Returnerar [ratt1, ratt2]. ms är väntetiden per anrop.

export async function hamtaTvaRatterEfterVarandra(
    id1: number,

    id2: number,

    ms: number = 100
): Promise<Ratt[]> {
    // TODO

    const item1 = await hamtaRattFranServer(id1, ms)

    const item2 = await hamtaRattFranServer(id2, ms)

    return [item1, item2]
}

// 5. Samma sak, men båda ANROPEN startas samtidigt (Promise.all). Ska gå dubbelt så snabbt.

export async function hamtaTvaRatterParallellt(
    id1: number,

    id2: number,

    ms: number = 100
): Promise<Ratt[]> {
    // TODO

    // parallel is faster as they start at the same time
    const [item1, item2] = await Promise.all([
        hamtaRattFranServer(id1, ms),

        hamtaRattFranServer(id2, ms)
    ])

    return [item1, item2]
}

// 6. Försök upp till maxForsok gånger. anropFn är en funktion som returnerar en promise.

//    Lyckas något försök: returnera resultatet. Misslyckas alla: kasta det SISTA felet.

//    Tips: en for-loop med try/catch inuti, och spara det senaste felet i en variabel.

export async function hamtaMedForsok<T>(
    anropFn: () => Promise<T>,

    maxForsok: number
): Promise<T> {
    // TODO
    let trial
    let errmsg: any
    for (let i = 1; i <= maxForsok; i++) {
        try {
            const trial = await anropFn()
            return trial
        } catch (err) {
            errmsg = err
        }
    }
    throw errmsg
}

// 7. Ge en promise en tidsgräns. Är den inte klar inom ms millisekunder: avvisa med

//    new Error("Tidsgränsen överskreds"). Tips: Promise.race med en promise som avvisas efter ms.

export function medTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    // TODO
    const maxtime = new Promise<T>((resolve, reject) => {
        setTimeout(() => {
            reject(new Error('Tidsgränsen överskreds'))
        }, ms)
    })

    return Promise.race([maxtime, promise])
}

// 8. Tillståndsmaskinen för att ladda något: laddar -> klar / tomt / fel.

//    hamtaFn returnerar en promise med en lista. vidTillstand anropas med ett objekt:

//      { typ: "laddar" }                       först av allt

//      { typ: "klar", ratter: [...] }          om listan har innehåll

//      { typ: "tomt" }                         om listan är tom

//      { typ: "fel", meddelande: "..." }       om hamtaFn misslyckas (felets message)

export async function laddaMeny(
    hamtaFn: () => Promise<Ratt[]>,

    vidTillstand: (tillstand: Tillstand) => void
): Promise<void> {
    // TODO
    vidTillstand({ typ: 'laddar' })
    try {
        const ratter = await hamtaFn()
        if (ratter.length > 0) vidTillstand({ typ: 'klar', ratter })
        else {
            vidTillstand({ typ: 'tomt' })
        }
    } catch (err: any) {
        vidTillstand({ typ: 'fel', meddelande: err.message })
    }
}

// Extra Assignment hamtaAllaForsiktigt(idLista)
export async function hamtaAllaForsiktigt(
    idLista: number[]
): Promise<{
    success: Ratt[]
    failure: { id: number; e: Error; msg: string }[]
}> {
    const ms = 15

    const items = await Promise.allSettled(
        idLista.map((id) => hamtaRattFranServer(id, ms))
    )
    const success: Ratt[] = []
    const failure: { id: number; e: Error; msg: string }[] = []
    for (const [index, item] of items.entries()) {
        if (item.status === 'fulfilled') success.push(item.value)
        else {
            const error =
                item.reason instanceof Error
                    ? item.reason
                    : new Error(String(item.reason))
            failure.push({
                id: idLista[index],
                e: error,
                msg: error.message
            })
        }
    }
    return { success, failure }
}
