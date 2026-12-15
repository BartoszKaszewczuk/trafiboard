import {TrafiService, TrafiServicePresentable} from "@/app/outgoing/traefik/models";
import {TraefikClient} from "@/app/outgoing/traefik/TraefikClient";
import {DEMO_MODE, TRAEFIK_HOSTS} from "@/app/outgoing/traefik/config";
import {NginxClient} from "@/app/outgoing/nginx/NginxClient";
import {TrafiHost, TrafiServicePresentableType} from "TrafiTypes";
import {applyDemoDomainOverride} from "@/app/utils";


export namespace RouteAggregator {
    export async function fetchPresentableTrafiServicesType(): Promise<Map<TrafiHost, TrafiServicePresentableType[]>> {
        // Traefik and NGINX probes run concurrently; total wait is bounded by the slowest host, not their sum.
        const [hostsTraefik, hostsNginx] = await Promise.all([
            TraefikClient.getTrafiServicesFromHosts(TRAEFIK_HOSTS),
            NginxClient.getTrafiServicesFromHosts(TRAEFIK_HOSTS),
        ])
        const hosts = new Map([...hostsTraefik, ...hostsNginx]);

        const mapOfPresentableServices = new Map<TrafiHost, TrafiServicePresentableType[]>()
        for (const [host, services] of hosts.entries()) {
            if (DEMO_MODE) {
                host.alias = applyDemoDomainOverride(host.alias ? host.alias : host.host)
            }
            const presentables: TrafiServicePresentableType[] = services.map((service: TrafiService) => {
     //         const screenshot = use(getScreenshot(service.getRoutes()[0]))
                const screenshot = undefined
                return TrafiServicePresentable.fromTrafiServiceType(service, screenshot)
            })
            mapOfPresentableServices.set(host, presentables)
        }
        return mapOfPresentableServices
    }
}